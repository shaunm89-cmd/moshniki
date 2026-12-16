const sports=['All sports','Football','Cricket','Basketball','NFL','Boxing','UFC','Rugby','AFL','Ice hockey','Baseball','Motorsport','Other'],fixed=[]
function add(s,l,c,rows,duration=120){
 for(let row of rows.split('|')){
 let [d,h,...n]=row.split(' '),t=Date.parse((+d<16||l.startsWith('UFC')?'2027-01-':'2026-12-')+d+'T'+h.slice(0,2)+':'+h.slice(2)+':00+11:00')
 fixed.push({s,l,c,t,n:n.join(' ').replace('/',' vs '),end:t+duration*60000,id:'f'+fixed.length})
 }}
add(2,'Big Bash League','Fox Cricket · AU','16 1915 Sydney Thunder/Adelaide Strikers|17 1915 Hobart Hurricanes/Brisbane Heat|18 1915 Melbourne Stars/Adelaide Strikers|19 1915 Sydney Thunder/Sydney Sixers|20 1915 Perth Scorchers/Hobart Hurricanes|21 1915 Melbourne Stars/Brisbane Heat|22 1915 Sydney Sixers/Melbourne Renegades|23 1915 Adelaide Strikers/Sydney Thunder',210)
add(3,'NBL','ESPN · AU & NZ','16 2130 Perth Wildcats/Melbourne United|17 1930 Sydney Kings/Cairns Taipans|18 1730 NZ Breakers/Tasmania JackJumpers|19 1730 Adelaide 36ers/Brisbane Bullets|19 2000 SE Melbourne Phoenix/Sydney Kings|20 1500 Illawarra Hawks/Melbourne United|20 1700 Cairns Taipans/Perth Wildcats|21 1930 Tasmania JackJumpers/Adelaide 36ers|22 1730 NZ Breakers/Brisbane Bullets|23 2000 Melbourne United/Cairns Taipans')
add(1,'A-League Men','Paramount+ · AU / Sky Sport · NZ','18 1940 Sydney FC/Perth Glory|19 1940 Melbourne City/Melbourne Victory')
add(1,'Premier League','Sky Sports · UK / Stan Sport · AU / Sky Sport · NZ','20 0430 Liverpool/Tottenham Hotspur|21 0100 Nottingham Forest/Everton|21 0100 Sunderland/Crystal Palace|21 0330 Arsenal/Manchester United')
add(1,'Premier League','TNT Sports · UK / Stan Sport · AU / Sky Sport · NZ','19 2330 Brentford/Newcastle United')
add(4,'NFL','Prime Video · US','18 1215 San Francisco 49ers/LA Chargers',195)
add(4,'NFL','FOX · US','20 0900 Seattle Seahawks/Philadelphia Eagles|21 0500 Miami Dolphins/Green Bay Packers|21 0500 Cincinnati Bengals/Carolina Panthers',195)
add(4,'NFL','CBS · US','20 1220 Chicago Bears/Buffalo Bills|21 0500 Baltimore Ravens/Pittsburgh Steelers',195)
add(5,'Boxing • PPV','Main Event · AU / DAZN PPV · US','20 1200 Devin Haney/Liam Paro',240)
add(6,'UFC Fight Night','Paramount+ · US','17 1200 Yair Rodriguez/Steve Garcia|24 1200 Sean Brady/Gabriel Bonfim',180)
const feeds=[[1,'soccer/eng.1','Premier League','Stan Sport · AU / Sky Sport · NZ'],[1,'soccer/aus.1','A-League Men','Paramount+ · AU / Sky Sport · NZ'],[1,'soccer/uefa.champions','Champions League','Stan Sport · AU'],[3,'basketball/nba','NBA'],[3,'basketball/nbl','NBL','ESPN · AU & NZ'],[4,'football/nfl','NFL'],[6,'mma/ufc','UFC'],[9,'hockey/nhl','NHL'],[10,'baseball/mlb','MLB'],[2,'cricket/8048','Big Bash League','Fox Cricket · AU'],[8,'australian-football/afl','AFL'],[7,'rugby-league/3','NRL'],[11,'racing/f1','Formula 1']]
