import 'server-only';
import { Resolver } from 'node:dns/promises';
import { connect } from 'node:tls';
import { isIP, BlockList } from 'node:net';
import { createHash } from 'node:crypto';
import { normalizeHostname } from './hostname';
export const tokenHash = (token:string) => createHash('sha256').update(token).digest('hex');
export function domainTarget(value = process.env.TENANT_DOMAIN_TARGET ?? '') { return normalizeHostname(value); }
/** Use the actual IPs displayed by the Vercel project, never infer ownership from them. */
export function domainAddresses(value = process.env.TENANT_DOMAIN_IPS ?? '') {
 const values = value.split(',').map(value => value.trim()).filter(Boolean);
 return values.length && values.every(value => isIP(value) === 4 && publicAddress(value)) ? [...new Set(values)] : [];
}
const blocked = new BlockList();
for(const [address,prefix] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.0.2.0',24],['192.168.0.0',16],['198.18.0.0',15],['198.51.100.0',24],['203.0.113.0',24],['224.0.0.0',4],['240.0.0.0',4]] as const) blocked.addSubnet(address,prefix,'ipv4');
const globalV6 = new BlockList(); globalV6.addSubnet('2000::',3,'ipv6');
const specialV6 = new BlockList();
specialV6.addSubnet('2001::',23,'ipv6');
specialV6.addSubnet('2001:db8::',32,'ipv6');
specialV6.addSubnet('2002::',16,'ipv6');
specialV6.addSubnet('3fff::',20,'ipv6');
export function publicAddress(address:string) {
 if(isIP(address)===4)return !blocked.check(address,'ipv4');
 if(isIP(address)===6)return globalV6.check(address,'ipv6')&&!specialV6.check(address,'ipv6');
 return false;
}
export function certificate(hostname:string,address:string):Promise<Date>{
 return new Promise((resolve,reject)=>{
  const socket=connect({host:address,port:443,servername:hostname,rejectUnauthorized:true});
  const timer=setTimeout(()=>socket.destroy(new Error('TLS timeout')),5000);
  socket.once('secureConnect',()=>{const expires=new Date(socket.getPeerCertificate().valid_to);if(!socket.authorized||!Number.isFinite(expires.getTime())||expires<=new Date())socket.destroy(new Error('Invalid certificate'));else {clearTimeout(timer);socket.destroy();resolve(expires);}});
  socket.once('error',error=>{clearTimeout(timer);socket.destroy();reject(error);});
 });
}
export async function inspectDomain(hostname:string,expectedHash:string,target:string|null,expectedAddresses:string[]=domainAddresses()){
 const resolver=new Resolver({timeout:2500,tries:1});
 let verified=false;
 try{const records=await resolver.resolveTxt(`_cabfiy-verification.${hostname}`);verified=records.some(parts=>tokenHash(parts.join(''))===expectedHash);}catch{/* Missing or unavailable TXT must never verify ownership. */}
 let dnsStatus=target||expectedAddresses.length?'MISMATCH':'NOT_CONFIGURED';let httpsStatus='NOT_CHECKED';let certificateExpiresAt:Date|null=null;
 const answers=await Promise.allSettled([resolver.resolve4(hostname),resolver.resolve6(hostname)]);
 const ipv4=answers[0].status==='fulfilled'?answers[0].value:[];
 const ipv6=answers[1].status==='fulfilled'?answers[1].value:[];
 const addresses=[...ipv4,...ipv6];
 // A-record mode requires every IPv4 destination to be approved and no unexpected AAAA.
 // A mixed destination can otherwise send some visitors to a different service.
 if(expectedAddresses.length && ipv4.length && ipv4.every(address=>expectedAddresses.includes(address)) && !ipv6.length && answers[1].status==='rejected' && ['ENODATA','ENOTFOUND'].includes(String((answers[1].reason as {code?:string}).code))) dnsStatus='MATCH_IP';
 if(target){try{const names=await resolver.resolveCname(hostname);if(names.some(name=>normalizeHostname(name)===target))dnsStatus='MATCH_CNAME';}catch{/* A-record domains need not have a CNAME. */}}
 if(dnsStatus==='MISMATCH'&&!addresses.length)dnsStatus='UNRESOLVED';
 if(verified&&['MATCH_IP','MATCH_CNAME'].includes(dnsStatus)){
  if(!addresses.length)httpsStatus='UNREACHABLE';
  else if(addresses.some(address=>!publicAddress(address)))httpsStatus='UNSAFE_ADDRESS';
  else {try{certificateExpiresAt=await certificate(hostname,addresses[0]);httpsStatus='VALID';}catch{httpsStatus='FAILED';}}
 }
 return {verified,dnsStatus,httpsStatus,certificateExpiresAt};
}
