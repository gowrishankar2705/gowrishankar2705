import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const t=process.env.GITHUB_TOKEN;
if(!t){console.log('No GITHUB_TOKEN, skipping fetch.');process.exit(0)}
const {username}=JSON.parse(readFileSync('profile/config.json'));
const query=`query($u:String!){user(login:$u){followers{totalCount} pullRequests{totalCount} issues{totalCount}
contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name color}}}}}}}`;
const r=await (await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${t}`},body:JSON.stringify({query,variables:{u:username}})})).json();
if(r.errors||!r.data?.user){console.error(r.errors||r);process.exit(1)}
const u=r.data.user,c=u.contributionsCollection,l={};
for(const n of u.repositories.nodes)for(const e of n.languages.edges){l[e.node.name]??=0;l[e.node.name]+=e.size}
mkdirSync('profile/data',{recursive:true});
writeFileSync('profile/data/github.json',JSON.stringify({
 days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])),
 total:c.contributionCalendar.totalContributions,
 stats:{Commits:c.totalCommitContributions,PRs:u.pullRequests.totalCount,Issues:u.issues.totalCount,Stars:u.repositories.nodes.reduce((a,n)=>a+n.stargazerCount,0),Repos:u.repositories.totalCount},
 langs:l}));
