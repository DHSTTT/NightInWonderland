const express = require('express');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'seats.txt');
const VOTES_FILE = path.join(__dirname, 'votes.json');

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-prom-secret-before-deploying',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 2*60*60*1000 }
}));
app.use(express.static(__dirname));

function getPeople() {
  // seats.txt format: one person per line; blank line separates tables.
  // Put [square brackets] around every guy. First person in each block is table representative.
  const raw = fs.readFileSync(DATA_FILE, 'utf8').replace(/\r/g, '');
  const blocks = raw.split(/\n\s*\n/).map(b=>b.split('\n').map(x=>x.trim()).filter(Boolean)).filter(b=>b.length);
  const people = [];
  const tables = blocks.map((lines, index) => {
    const tableNo = index + 1;
    const rep = parsePerson(lines[0], tableNo, true);
    const members = lines.slice(1).map(line=>parsePerson(line, tableNo, false));
    people.push(rep, ...members);
    return { table: tableNo, representative: rep.name, size: 1 + members.length };
  });
  const seen = new Set();
  for (const p of people) {
    const key = p.name.toLowerCase();
    if (seen.has(key)) throw new Error('Duplicate attendee name in seats.txt: ' + p.name);
    seen.add(key);
  }
  return { people, tables };
}
function parsePerson(line, table, isRep) {
  const isGuy = /^\[.*\]$/.test(line);
  const name = line.replace(/^\[|\]$/g, '').trim();
  const match = name.match(/\((6C\d+)\)\s*$/i);
  return { name, className: match ? match[1].toUpperCase() : '', gender: isGuy ? 'M' : 'F', table, isRep };
}
function usernameKey(s) { return String(s||'').replace(/\s+/g,'').toLowerCase(); }
function initials(name) {
  return name.replace(/\([^)]*\)/g,'').replace(/[^A-Za-z\s-]/g,' ').trim()
    .split(/[\s-]+/).filter(Boolean).map(w=>w[0]).join('').toUpperCase();
}
function readVotes() {
  if (!fs.existsSync(VOTES_FILE)) fs.writeFileSync(VOTES_FILE, JSON.stringify({votes:[]}, null, 2));
  return JSON.parse(fs.readFileSync(VOTES_FILE,'utf8'));
}
function writeVotes(data) { fs.writeFileSync(VOTES_FILE, JSON.stringify(data,null,2)); }

app.get('/api/data', (req,res) => {
  try { res.json(getPeople()); } catch(e) { res.status(500).json({error:e.message}); }
});
app.post('/api/login', (req,res) => {
  try {
    const {people}=getPeople();
    const user=people.find(p=>usernameKey(p.name)===usernameKey(req.body.username));
    if (!user || String(req.body.password||'').toUpperCase() !== initials(user.name))
      return res.status(401).json({error:'Incorrect username or password.'});
    req.session.userName=user.name;
    res.json({user:{name:user.name}});
  } catch(e) { res.status(500).json({error:e.message}); }
});
app.get('/api/vote-status',(req,res)=>{
  if(!req.session.userName)return res.status(401).json({error:'Please log in.'});
  res.json({hasVoted:readVotes().votes.some(v=>v.voter===req.session.userName)});
});
app.post('/api/vote',(req,res)=>{
  if(!req.session.userName)return res.status(401).json({error:'Please log in.'});
  try {
    const {people}=getPeople(), {king,queen}=req.body;
    const kingPerson=people.find(p=>p.name===king && p.gender==='M');
    const queenPerson=people.find(p=>p.name===queen && p.gender==='F');
    if(!kingPerson||!queenPerson)return res.status(400).json({error:'Please choose a valid King and Queen candidate.'});
    const data=readVotes();
    if(data.votes.some(v=>v.voter===req.session.userName))
      return res.status(409).json({error:'A vote has already been recorded for this account.'});
    data.votes.push({voter:req.session.userName, king, queen, submittedAt:new Date().toISOString()});
    writeVotes(data);
    res.json({ok:true});
  } catch(e) { res.status(500).json({error:e.message}); }
});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));

app.listen(PORT,()=>console.log(`Prom app running at http://localhost:${PORT}`));
