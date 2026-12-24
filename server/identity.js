// GitHub Actions OIDC. The deploy never needs a GitHub access token.
const issuer = "https://token.actions.githubusercontent.com";
const project = "AranProGram/pyadventure";
const decode = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(decode(s)));
export async function identity(token, challenge) {
  const parts = token.split(".");
  if(parts.length!==3) return null;
  const [header,body,signature] = parts;
  const {alg,kid} = json(header);
  if(alg!=="RS256" || typeof kid!=="string") return null;
  const claims = json(body);
  const now = Date.now()/1000;
  const requirements = {
    issuer: claims.iss===issuer,
    audience: claims.aud==="https://pyadventure.pages.dev/admin/"+challenge,
    time: Number.isFinite(claims.exp) && claims.exp>now && Number.isFinite(claims.iat) &&
       claims.iat<=now+30 && claims.iat>=now-600 && !(claims.nbf>now+30),
    repository: String(claims.repository_id)==="1345989104" && claims.repository===project,
    workflow: claims.workflow_ref===project+"/.github/workflows/pyventure-admin.yml@refs/heads/main",
    branch: claims.ref==="refs/heads/main" && claims.event_name==="workflow_dispatch",
    attempt: String(claims.run_attempt)==="1",
    actor: ["aranprogram","beaaher"].includes(claims.actor.toLowerCase())
  };
  for (const [reason,ok] of Object.entries(requirements)) if(!ok) return {error:reason};
  const response = await fetch(issuer+"/.well-known/jwks",{redirect:"error",headers:{"User-Agent":"PyVenture-Auth","Accept":"application/json"},cf:{cacheTtl:600,cacheEverything:true}});
  if (!response.ok) return {error:"keys"};
  const key = (await response.json()).keys.find(k=>k.kid===kid && k.kty==="RSA" && k.use==="sig");
  if (!key) return {error:"key"};
  const algorithm = {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"};
  const pub = await crypto.subtle.importKey("jwk",key,algorithm,false,["verify"]);
  const ok = await crypto.subtle.verify(algorithm,pub,decode(signature),new TextEncoder().encode(header+"."+body));
  return ok ? {actor:claims.actor} : {error:"signature"};
}
