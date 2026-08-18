
    function normalize(str) {
      return str.toLowerCase().replace(/[.,!?;:-_=+'"@#$%^&*]/g,'').trim();
    }

    const chapters = {
      '9': ['bene = well','comes = comrade, companion','cōpiae = forces, troops','custōdiō = guard','dēfendō = defend','deinde = then','dēleō = destroy','dūcō = lead, take','dux = leader','gerō = wear clothes, wage war','hostis = enemy','incendō = burn, set on fire','incola = inhabitant','invītō = invite','mīles = soldier','mittō = send','mors = death','moveō = move','necō = kill','occīdō = kill','occupō = take possession of, occupy','oppidum = town','oppugnō = attack','patria = country, homeland','proelium = battle','rapiō = seize, grab','scūtum = shield','superō = overcome, overpower','trādō = hand over, hand down','vulnerō = wound, injure'],
      '10': ['-que = and','aliī....aliī..... = some ... others','alius = other, another','amor = love','circum = around','coniūnx = husband, wife','doceō = teach','doctus = educated','exspectō = wait for, expect','forte = by chance','fugiō = run away, flee','inter = among, between','inveniō = find','iter = journey','lūx = light, daylight','marītus = husband','mīrābilis = wonderful, extraordinary','mulier = woman, wife','nauta = sailor','nāvigō = sail','nāvis = ship','necesse = necessary','nihil = nothing','parēns = parent','pars = part','post = after, behind','quaerō = search for, look for, ask','satis = enough','statim = at once, immediately','teneō = hold','turba = crowd','tūtus = safe'],
      '11': ['accipiō = receive, accept, take in','adveniō = arrive','autem = but, however','cārus = dear, beloved','cōnsilium = plan, idea, advice','dēbeō = owe, ought, should, must','discēdō = depart, leave','ecce! = look!','intellegō = understand, realise','intrō = enter','neque, nec = and not, nor, neither','nūntiō = announce, report','pāx = peace','poēta = poet','porta = gate','posteā = afterwards','prō = in front of, for, on behalf of','propter = on account of, because of','putō = think','quō? = to where?','redūcō = lead back, bring back','relinquō = leave, leave behind','servō = save, protect, keep','socius = ally','stō = stand','taceō = be silent, be quiet','tempus = time','unda = wave','unde? = from where?','validus = strong'],
      '12': ['cadō = fall','caput = head','celer = quick, fast','colligō = gather together, collect','cōnstituō = decide','contendō = hasten, march, compete','crās = tomorrow','dēspērō = despair','effugiō = escape','errō = stray, make a mistake','fortasse = perhaps','frāter = brother','gēns = family, tribe, people','gravis = heavy, serious','herī = yesterday','hodiē = today','igitur = therefore, and so','īnsula = island','nam = for','nārrō = tell, relate','nēmō = no one, nobody','nox = night','nūllus = not any, no','portō = carry, bear, take','rēgnum = kingdom','sedeō = sit','soror = sister','trahō = drag','vēndō = sell','ventus = wind']
    };

    let words = [];
    let current = null;
    let score = 0;
    let total = 0;
    let mode = 'mc';
    let answered = false;

    function loadChapter() {
      const chapter = document.getElementById('chapterSelect').value;
      words = chapters[chapter].map(line => {
        const i = line.indexOf('=');
        return {
          word: line.slice(0, i).trim(),
          definitions: line.slice(i + 1).split(',').map(d => normalize(d))
        };
      });

      // NEW: Update the answers box immediately if it is currently visible
      const answersBox = document.getElementById('allAnswers');
      if (!answersBox.classList.contains('hidden')) {
        answersBox.innerHTML = chapters[chapter].join('<br>');
      }
    }

    function showAllAnswers() {
      const chapter = document.getElementById('chapterSelect').value;
      const box = document.getElementById('allAnswers');
      if (!box.classList.contains('hidden')) {
        box.classList.add('hidden');
        box.innerHTML = '';
      } else {
        box.innerHTML = chapters[chapter].join('<br>');
        box.classList.remove('hidden');
      }
    }

    function startTest() {
      loadChapter();
      mode = document.getElementById('modeSelect').value;
      score = 0; total = 0;
      document.getElementById('score').textContent = 'Score: 0 / 0';
      document.getElementById('setup').classList.add('hidden');
      document.getElementById('quiz').classList.remove('hidden');
      
      // Ensures the answers are hidden when the test starts
      document.getElementById('allAnswers').classList.add('hidden'); 
      
      nextWord();
    }

    function nextWord() {
      answered = false;
      current = words[Math.floor(Math.random() * words.length)];
      document.getElementById('currentWord').textContent = current.word;
      document.getElementById('answer').value = '';
      document.getElementById('result').textContent = '';
      document.getElementById('choices').innerHTML = '';

      if (mode === 'mc') {
        document.getElementById('answer').classList.add('hidden');
        document.getElementById('choices').classList.remove('hidden');
        createChoices();
      } else {
        document.getElementById('answer').classList.remove('hidden');
        document.getElementById('choices').classList.add('hidden');
        document.getElementById('answer').focus();
      }
    }

    function createChoices() {
      const pool = words.flatMap(w => w.definitions);
      const opts = [current.definitions[0]];
      while (opts.length < 4) {
        const d = pool[Math.floor(Math.random() * pool.length)];
        if (!opts.includes(d)) opts.push(d);
      }
      opts.sort(() => Math.random() - 0.5);
      opts.forEach(opt => {
        const b = document.createElement('button');
        b.textContent = opt;
        b.className = 'choice';
        b.onclick = () => answered ? nextWord() : checkAnswer(opt);
        document.getElementById('choices').appendChild(b);
      });
    }

    function checkAnswer(ans) {
      if (answered) return;
      answered = true;
      const user = mode === 'type' ? normalize(document.getElementById('answer').value) : ans;
      total++;
      if (current.definitions.includes(user)) {
        score++;
        document.getElementById('result').textContent = '✅ Correct';
      } else {
        document.getElementById('result').textContent = '❌ ' + current.definitions.join(', ');
      }
      document.getElementById('score').textContent = `Score: ${score} / ${total}`;
    }

    function endTest() {
      document.getElementById('quiz').classList.add('hidden');
      document.getElementById('summary').classList.remove('hidden');
      document.getElementById('finalScore').textContent = `You scored ${score} out of ${total}`;
    }

    function resetTest() {
      document.getElementById('summary').classList.add('hidden');
      document.getElementById('setup').classList.remove('hidden');
      document.getElementById('allAnswers').classList.add('hidden');
    }

    document.addEventListener('keydown', e => {
      if (document.getElementById('quiz').classList.contains('hidden')) return;
      if (e.key === 'Enter') answered ? nextWord() : checkAnswer();
    });
  
