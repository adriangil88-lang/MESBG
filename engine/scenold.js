'use strict';
// PARTICIPANTS impresos de los escenarios del libro base [02-p218-239] y de El Hobbit [10-p136-152] que no tenían lista propia.
// Cada lista está copiada del texto del libro (ids de SC en engine/scenarios.js); las notas indican la página.
module.exports={
  lastAlliance:{good:['Elendil, High King of Gondor and Arnor','Isildur','Gil-galad, High King of the Elves','Elrond, Master of Rivendell','36 Warriors of Numenor: 12 with shield, 12 with spear & shield, 12 with bow','37 High Elf Warriors: 12 with spear and shield, 12 with Elf bow, 12 with no additional equipment, 1 with banner'],
    evil:['The Dark Lord Sauron','4 Orc Captains with shield','2 Mordor Trolls','72 Mordor Orcs: 24 with shield, 24 with spear, 12 with two-handed weapon, 12 with Orc bow']},   // [02-p219]
  khazadDum:{good:['Durin, King of Khazad-dum','Mardin','Dwarf Captain with shield','12 Khazad Guard with the Hearthguard upgrade','12 Iron Guard','6 Vault Warden teams','24 Dwarf Warriors','Dwarf Ballista'],
    evil:['The Balrog','Moria Goblin Captain with shield','Moria Goblin Shaman','Moria Blackshield Captain','12 Moria Blackshields','12 Moria Goblin Prowlers','36 Moria Goblins: 12 with shield, 12 with spear, 12 with Orc bow','Moria Goblin Drum','3 Cave Trolls']},   // [02-p221]
  arnor:{good:['Arvedui, Last King of Arnor','Malbeth the Seer','Captain of Arnor','24 Warriors of Arnor','12 Rangers of Arnor'],
    evil:['Shade','Angmar Orc Captain with shield','Angmar Orc Shaman','Barrow-wight','3 Dead Marsh Spectres','24 Angmar Orc Warriors: 8 with shield, 8 with spear, 4 with Orc bow, 4 with two-handed weapon','2 Cave Trolls']},   // [02-p223]
  amonHen:{good:['Frodo Baggins with Sting and Mithril Coat','Samwise Gamgee','Meriadoc Brandybuck','Peregrin Took','Aragorn - Strider with bow','Legolas Greenleaf','Gimli, son of Gloin','Boromir of Gondor'],
    evil:['Lurtz','Uruk-hai Scout Captain','24 Uruk-hai Scouts: 8 with no additional equipment, 8 with shield, 8 with Uruk-hai bow']},   // [02-p225]; todos los Buenos llevan Capa Élfica
  ithilien:{good:['Faramir, Captain of Gondor with bow','Madril, Captain of Ithilien','Damrod, Ranger of Ithilien','24 Rangers of Gondor: 16 with no additional equipment, 8 with spear'],
    evil:['2 War Mumakil of Harad each with 12 Haradrim Warriors with bow','24 Haradrim Warriors with spear']},   // [02-p227]
  ents:{good:['Treebeard with Merry & Pippin','5 Ents'],
    evil:['4 Orc Captains with shield','48 Orcs Warriors: 16 with shield, 16 with spear, 8 with two-handed weapon, 8 with Orc bow']},   // [02-p231]
  druadan:{good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Eomer, Marshal of the Riddermark with armoured horse and shield','Eowyn, Shield Maiden of Rohan with armour, shield and horse','Gamling, Captain of Rohan with horse (mounted)','12 Riders of Rohan: 4 with throwing spear','Ghan-buri-Ghan','9 Woses Warriors'],
    evil:['3 Morannon Orc Captains with shield','36 Morannon Orcs: 8 with shield, 8 with spear & shield']},   // [02-p233]
  blackShips:{good:['The King of the Dead','10 Warriors of the Dead','6 Riders of the Dead'],
    evil:['3 Corsair Captains','3 Corsair Bo\'suns','24 Corsairs of Umbar: 8 with shield, 8 with spear, 8 with bow']},   // [02-p235]
  bywater:{good:['Frodo of the Nine Fingers on pony','Samwise the Brave on pony','Meriadoc, Captain of the Shire on pony','Peregrin, Captain of the Shire on pony','8 Battlin\' Brandybucks','8 Tookish Hunters','8 Hobbit Shirriffs'],
    evil:['Sharkey & Worm','24 Ruffians']},   // [02-p239]
  azanulbizar:{good:['Thror','Thrain','Young Thorin Oakenshield','Young Balin the Dwarf','Young Dwalin the Dwarf','36 Warriors of Erebor','24 Grim Hammers'],
    evil:['Azog','The Keeper of the Dungeons','3 Gundabad Orc Captains','48 Gundabad Orcs']},   // [10-p138]
  roastMutton:{good:['Thorin Oakenshield','Kili the Dwarf','Fili the Dwarf','Balin the Dwarf','Dwalin the Dwarf','Bifur the Dwarf','Bofur the Dwarf','Bombur the Dwarf','Ori the Dwarf','Nori the Dwarf','Dori the Dwarf','Oin the Dwarf','Gloin the Dwarf','Bilbo Baggins'],
    evil:['Bill the Troll','Bert the Troll','Tom the Troll']},   // [10-p140]: Thorin sin Orcrist, Bilbo sin Sting ni Anillo
  huntingParty:{good:['Elrond, Master of Rivendell with heavy armour and horse','12 Rivendell Knights with shield'],
    evil:['Yazneg on Fell Warg','12 Hunter Orcs on Fell Warg','12 Fell Wargs']},   // [10-p142]
  goblinTown:{good:['Thorin Oakenshield with Orcrist and Oakenshield','Kili the Dwarf','Fili the Dwarf','Balin the Dwarf','Dwalin the Dwarf','Bifur the Dwarf','Bofur the Dwarf','Bombur the Dwarf','Ori the Dwarf','Nori the Dwarf','Dori the Dwarf','Oin the Dwarf','Gloin the Dwarf','Gandalf the Grey'],
    evil:['The Goblin King','Grinnah','The Goblin Scribe','Goblin Captain','36 Goblin Warriors']},   // [10-p144]
  fryingPan:{good:['Thorin Oakenshield with Orcrist and Oakenshield','Bilbo Baggins with Sting','Gwaihir','4 Great Eagles'],
    evil:['Azog on White Warg','Fimbul the Hunter on Fell Warg','12 Hunter Orcs on Fell Warg','12 Fell Wargs']},   // [10-p146]
  fliesSpiders:{good:['Thorin Oakenshield with Orcrist and Oakenshield','Kili the Dwarf','Fili the Dwarf','Balin the Dwarf','Dwalin the Dwarf','Bifur the Dwarf','Bofur the Dwarf','Bombur the Dwarf','Ori the Dwarf','Nori the Dwarf','Dori the Dwarf','Oin the Dwarf','Gloin the Dwarf','Legolas Greenleaf','Tauriel','10 Mirkwood Rangers'],
    evil:['10 Mirkwood Spiders']},   // [10-p148]
  fireWater:{good:['Bard the Bowman','Bain, Son of Bard','Sigrid & Tilda','Tauriel','Kili the Dwarf','Fili the Dwarf','Bofur the Dwarf','Oin the Dwarf','Master of Lake-town','Alfrid the Councillor','Braga, Captain of the Guard','24 Lake-town Guard: 8 with sword, 8 with spear, 8 with bow'],
    evil:['Smaug']},   // [10-p150]
  necromancerFall:{good:['Gandalf the Grey','Saruman the White','Radagast the Brown on Sleigh','Galadriel, Lady of Light','Elrond, Master of Rivendell'],
    evil:['The Necromancer of Dol Guldur','The Keeper of the Dungeons','9 Nazgul of Dol Guldur']},   // [10-p152]
  pelennor:{forces:{   // [02-p237] las seis fuerzas del libro; el despliegue y las reservas (Minas Tirith, Harad, Rey Brujo) se apoyan en estas etiquetas
    minasTirith:{good:['Prince Imrahil of Dol Amroth with lance and armoured horse','Forlong the Fat','12 Knights of Dol Amroth with lance and armoured horse','12 Axemen of Lossarnach'],evil:[]},
    rohan:{good:['Theoden, King of Rohan, with heavy armour, shield and armoured horse','Eomer, Marshal of the Riddermark with armoured horse and shield','Eowyn, Shield Maiden of Rohan with armour, shield and horse','Gamling, Captain of Rohan with horse (mounted)','Meriadoc Brandybuck Knight of the Mark','30 Riders of Rohan'],evil:[]},
    greyCompany:{good:['Aragorn - Strider with Anduril, Flame of the West','Legolas Greenleaf with armour','Gimli, son of Gloin','Halbarad with the banner of Arwen Evenstar','Elladan & Elrohir with heavy armour','The King of the Dead','Angbor the Fearless','Duinhir','12 Rangers of the North','12 Blackroot Vale Archers','12 Clansmen of Lamedon','10 Warriors of the Dead'],evil:[]},
    mordor:{good:[],evil:['The Witch-king of Angmar on Fell Beast with the Crown of Morgul and flail','Gothmog Lieutenant of Sauron on Warg','3 Morannon Orc Captains','48 Morannon Orcs','2 Mordor Trolls']},
    easterling:{good:[],evil:['Amdur, Lord of Blades on horse','Easterling Captain with shield','20 Easterling Warriors']},
    khand:{good:[],evil:['Khandish King on Chariot','Khandish Chieftain','9 Khandish Warriors','4 Khandish Horsemen','2 Khandish Charioteers']},
    harad:{good:[],evil:['Suladan the Serpent Lord with horse','The Golden King of Abrakhan','2 War Mumakil of Harad with 12 Harad Warrior crew','1 War Mumak of Far Harad with 12 Mahud Warrior crew','6 Serpent Riders','12 Haradrim Raiders','12 Abrakhan Merchant Guard']}}}
};
