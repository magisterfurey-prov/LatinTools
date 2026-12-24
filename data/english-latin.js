// The Level 1 sentences for the Translation page's "English to Latin" exercise: 8 for each of Chapters 1-21.
// Each uses only vocabulary and grammar its chapter has reached. Edit this file directly to add or change one.
//
//   english   what the student is asked to translate. "You" is one person, "you all" more than one.
//   latin     the model answer the page shows.
//   key       which answers are right, when more than "these words in any order" is needed (js/latin-match.js).
//             Without a key the words of `latin` may come in any order (nōn stays just before the word after it).
//   order     pairs "a b": a must come before b (the subject of an indirect statement before its object).
//
// In a key:
//   a/b          either word                      (a)          may be left out
//   [a b]        stay next to each other, in any order
//   <a b>        a phrase led by a (a preposition, "quam"): together, a first (or second: magnā cum laude)
//   {a b}        a relative clause: together, a first, after what comes before it
//   [a & b]      "a and b": either order, with et, atque or -que
//   x ; y        two parts that keep their order (a connector such as ; sed ; can stand alone)
//   ~x           this part may come before or after the part beside it
//   ?x           a question: the first word of the part carries -ne
//   ^a  'a  *a   a is first in its part / is not first / is a name being called (vocative)
//   nōn:a,b      nōn must be just before a or b (plain nōn: just before the word written after it)

export const COMPOSITIONS = [
  // ---------- Chapter 1 ----------
  { id: 'e1', chapter: 1, english: 'The girl loves the water.', latin: 'Puella aquam amat.' },
  { id: 'e2', chapter: 1, english: 'The sailor loves the land.', latin: 'Nauta terram amat.' },
  { id: 'e3', chapter: 1, english: 'The she-wolf takes care of the girl.', latin: 'Lupa puellam cūrat.' },
  { id: 'e4', chapter: 1, english: 'The athlete walks well.', latin: 'Āthlēta bene ambulat.' },
  { id: 'e5', chapter: 1, english: 'The daughter is a poet.', latin: 'Fīlia poēta est.' },
  { id: 'e6', chapter: 1, english: 'The poet loves Rome, and so he walks.', latin: 'Poēta Rōmam amat; itaque ambulat.',
    key: 'poēta rōmam amat ; itaque ; ambulat' },
  { id: 'e7', chapter: 1, english: 'The farmer walks, and afterwards he takes care of the land.', latin: 'Agricola ambulat et posteā terram cūrat.',
    key: 'agricola ambulat ; et ; posteā terram cūrat' },
  { id: 'e8', chapter: 1, english: 'The sailor loves the girl, and the girl loves the sailor.', latin: 'Nauta puellam amat et puella nautam amat.',
    key: 'nauta puellam amat ; et ; puella nautam (amat)' },

  // ---------- Chapter 2 ----------
  { id: 'e9', chapter: 2, english: 'I love the fatherland.', latin: 'Patriam amō.', key: '(ego) patriam amō' },
  { id: 'e10', chapter: 2, english: 'You are telling a story.', latin: 'Fābulam nārrās.', key: '(tū) fābulam nārrās' },
  { id: 'e11', chapter: 2, english: 'We are waiting for the girls.', latin: 'Puellās exspectāmus.', key: '(nōs) puellās exspectāmus' },
  { id: 'e12', chapter: 2, english: 'You all do not see the athletes.', latin: 'Āthlētās nōn vidētis.', key: '(vōs) āthlētās nōn vidētis' },
  { id: 'e13', chapter: 2, english: 'The sailors ought to prepare the water.', latin: 'Nautae aquam parāre dēbent.' },
  { id: 'e14', chapter: 2, english: 'The girl is calling the farmers.', latin: 'Puella agricolās vocat.' },
  { id: 'e15', chapter: 2, english: 'Now I am a sailor.', latin: 'Nunc nauta sum.', key: '(ego) nunc nauta sum' },
  { id: 'e16', chapter: 2, english: 'The poets tell stories for a long time.', latin: 'Poētae fābulās diū nārrant.' },

  // ---------- Chapter 3 ----------
  { id: 'e17', chapter: 3, english: 'The boy’s friend is walking in the road.', latin: 'Amīcus puerī in viā ambulat.',
    key: '[amīcus puerī] <in viā> ambulat' },
  { id: 'e18', chapter: 3, english: 'I am at home with a friend.', latin: 'Domī cum amīcō sum.', key: '(ego) domī <cum amīcō> sum' },
  { id: 'e19', chapter: 3, english: 'Son, you see the stream.', latin: 'Fīlī, rīvum vidēs.', key: '*fīlī (tū) rīvum vidēs' },
  { id: 'e20', chapter: 3, english: 'We are very afraid of the man.', latin: 'Virum valdē timēmus.', key: '(nōs) virum valdē timēmus' },
  { id: 'e21', chapter: 3, english: 'You all are walking in the field with the boys.', latin: 'In agrō cum puerīs ambulātis.',
    key: '(vōs) <in agrō> <cum puerīs> ambulātis' },
  { id: 'e22', chapter: 3, english: 'The men are calling the farmer’s sons.', latin: 'Virī fīliōs agricolae vocant.',
    key: 'virī [fīliōs agricolae] vocant' },
  { id: 'e23', chapter: 3, english: 'I have a little house, and you have a field.', latin: 'Ego casam habeō et tū agrum habēs.',
    key: '(ego) casam habeō ; et ; (tū) agrum (habēs)' },
  { id: 'e24', chapter: 3, english: 'Friends, you all are walking in the stream.', latin: 'Amīcī, in rīvō ambulātis.',
    key: '*amīcī (vōs) <in rīvō> ambulātis' },

  // ---------- Chapter 4 ----------
  { id: 'e25', chapter: 4, english: 'We are giving the good boy a reward.', latin: 'Puerō bonō praemium damus.',
    key: '(nōs) [puerō bonō] praemium damus' },
  { id: 'e26', chapter: 4, english: 'The armed men are entering the great camp.', latin: 'Virī armātī māgna castra intrant.',
    key: ['[virī armātī] [māgna castra] intrant', '[virī armātī] <in māgna castra> intrant'] },
  { id: 'e27', chapter: 4, english: 'The Romans do not fear war.', latin: 'Rōmānī bellum nōn timent.' },
  { id: 'e28', chapter: 4, english: 'I am walking out of the camp.', latin: 'Ē castrīs ambulō.', key: '(ego) <ē/ex castrīs> ambulō' },
  { id: 'e29', chapter: 4, english: 'You are preparing a bad trick, but I am giving a just reward.', latin: 'Tū dolum malum parās, sed ego praemium iūstum dō.',
    key: '(tū) [dolum malum] parās ; sed ; (ego) [praemium iūstum] dō' },
  { id: 'e30', chapter: 4, english: 'You all are giving rewards to the Roman girls.', latin: 'Puellīs Rōmānīs praemia datis.',
    key: '(vōs) [puellīs rōmānīs] praemia datis' },
  { id: 'e31', chapter: 4, english: 'The man orders the boys to walk to the camp.', latin: 'Vir puerōs ad castra ambulāre iubet.',
    key: 'vir puerōs <ad castra> ambulāre iubet', order: ['vir puerōs'] },
  { id: 'e32', chapter: 4, english: 'The famous poet is telling the daughter a story.', latin: 'Poēta praeclārus fīliae fābulam nārrat.',
    key: '[poēta praeclārus] fīliae fābulam nārrat' },

  // ---------- Chapter 5 ----------
  { id: 'e33', chapter: 5, english: 'The long letter is being prepared by the beautiful girl.', latin: 'Epistula longa ā puellā pulchrā parātur.',
    key: '[epistula longa] <ā/ab puellā pulchrā> parātur' },
  { id: 'e34', chapter: 5, english: 'We are always thinking about the family.', latin: 'Semper dē familiā cōgitāmus.',
    key: '(nōs) semper <dē familiā> cōgitāmus' },
  { id: 'e35', chapter: 5, english: 'I am loved by the wretched man.', latin: 'Ā virō miserō amor.', key: '(ego) <ā virō miserō> amor' },
  { id: 'e36', chapter: 5, english: 'You are seen by many men.', latin: 'Ā multīs virīs vidēris.', key: '(tū) <ā/ab multīs virīs> vidēris' },
  { id: 'e37', chapter: 5, english: 'The boys are not feeling pain, for help is being prepared.', latin: 'Puerī nōn dolent, nam auxilium parātur.',
    key: 'puerī nōn dolent ; nam ; auxilium parātur' },
  { id: 'e38', chapter: 5, english: 'The letters are long.', latin: 'Epistulae longae sunt.' },
  { id: 'e39', chapter: 5, english: 'You all are thinking about the good plan.', latin: 'Dē cōnsiliō bonō cōgitātis.',
    key: '(vōs) <dē cōnsiliō bonō> cōgitātis' },
  { id: 'e40', chapter: 5, english: 'We are being called by the family.', latin: 'Ā familiā vocāmur.', key: '(nōs) <ā familiā> vocāmur' },

  // ---------- Chapter 6 ----------
  { id: 'e41', chapter: 6, english: 'I cannot see in the darkness.', latin: 'In tenebrīs vidēre nōn possum.',
    key: '(ego) <in tenebrīs> vidēre nōn possum' },
  { id: 'e42', chapter: 6, english: 'You can teach the boys good examples.', latin: 'Puerōs exempla bona docēre potes.',
    key: '(tū) puerōs [exempla bona] docēre potes' },
  { id: 'e43', chapter: 6, english: 'We are accustomed to remain at home on account of the darkness.', latin: 'Propter tenebrās domī manēre solēmus.',
    key: '(nōs) <propter tenebrās> domī manēre solēmus' },
  { id: 'e44', chapter: 6, english: 'While I save the books, you all often lie in the field.', latin: 'Dum librōs servō, in agrō saepe iacētis.',
    key: '~^dum (ego) librōs servō ; (vōs) <in agrō> saepe iacētis' },
  { id: 'e45', chapter: 6, english: 'A good book can strengthen the mind.', latin: 'Liber bonus animum firmāre potest.',
    key: '[liber bonus] animum firmāre potest' },
  { id: 'e46', chapter: 6, english: 'The men are able to judge well.', latin: 'Virī bene iūdicāre possunt.' },
  { id: 'e47', chapter: 6, english: 'We can save the girl’s life.', latin: 'Vītam puellae servāre possumus.',
    key: '(nōs) [vītam puellae] servāre possumus' },
  { id: 'e48', chapter: 6, english: 'You all ought to remain in the little house.', latin: 'In casā manēre dēbētis.',
    key: '(vōs) <in casā> manēre dēbētis' },

  // ---------- Chapter 7 ----------
  { id: 'e49', chapter: 7, english: 'My sister thinks that the old man is strict.', latin: 'Soror mea senem sevērum esse putat.',
    key: '[soror mea] senem sevērum esse putat' },
  { id: 'e50', chapter: 7, english: 'I think that the girl loves peace.', latin: 'Putō puellam pācem amāre.',
    key: '(ego) putō puellam pācem amāre', order: ['puellam pācem'] },
  { id: 'e51', chapter: 7, english: 'You envy the old man.', latin: 'Senī invidēs.', key: '(tū) senī invidēs' },
  { id: 'e52', chapter: 7, english: 'We do not envy my sister.', latin: 'Sorōrī meae nōn invidēmus.', key: '(nōs) [sorōrī meae] nōn invidēmus' },
  { id: 'e53', chapter: 7, english: 'You all always love peace.', latin: 'Pācem semper amātis.', key: '(vōs) pācem semper amātis' },
  { id: 'e54', chapter: 7, english: 'The mistress thinks that she (herself) is loved by the sparrow.', latin: 'Domina putat sē ā passere amārī.',
    key: 'domina putat sē <ā passere> amārī' },
  { id: 'e55', chapter: 7, english: 'The old men are telling the girl strict words.', latin: 'Senēs puellae verba sevēra nārrant.',
    key: 'senēs puellae [verba sevēra] nārrant' },
  { id: 'e56', chapter: 7, english: 'We think that the sparrow is the girl’s pet.', latin: 'Passerem dēliciās puellae esse putāmus.',
    key: '(nōs) passerem [dēliciās puellae] esse putāmus' },

  // ---------- Chapter 8 ----------
  { id: 'e57', chapter: 8, english: 'The king is sailing to the temple.', latin: 'Rēx ad templum nāvigat.', key: 'rēx <ad templum> nāvigat' },
  { id: 'e58', chapter: 8, english: 'The soldiers are conquering with great courage.', latin: 'Mīlitēs māgnā cum fortitūdine vincunt.',
    key: ['mīlitēs <cum māgnā fortitūdine> vincunt', 'mīlitēs [māgnā fortitūdine] vincunt'] },
  { id: 'e59', chapter: 8, english: 'I am freeing the people from fear.', latin: 'Hominēs timōre līberō.',
    key: ['(ego) hominēs timōre līberō', '(ego) hominēs <ā timōre> līberō'] },
  { id: 'e60', chapter: 8, english: 'You understand the words of the oracle.', latin: 'Verba ōrāculī intellegis.',
    key: '(tū) [verba ōrāculī] intellegis' },
  { id: 'e61', chapter: 8, english: 'At last we are defeating the leader.', latin: 'Tandem ducem vincimus.', key: '(nōs) tandem ducem vincimus' },
  { id: 'e62', chapter: 8, english: 'You all are saying that the king is good.', latin: 'Rēgem bonum esse dīcitis.',
    key: '(vōs) rēgem bonum esse dīcitis' },
  { id: 'e63', chapter: 8, english: 'The leader is being defeated by the soldiers.', latin: 'Dux ā mīlitibus vincitur.', key: 'dux <ā mīlitibus> vincitur' },
  { id: 'e64', chapter: 8, english: 'The king decides to sail against the Romans.', latin: 'Rēx contrā Rōmānōs nāvigāre dēcernit.',
    key: 'rēx <contrā rōmānōs> nāvigāre dēcernit' },

  // ---------- Chapter 9 ----------
  { id: 'e65', chapter: 9, english: 'We are coming into the city.', latin: 'In urbem venīmus.', key: '(nōs) <in/ad urbem> venīmus' },
  { id: 'e66', chapter: 9, english: 'The citizens are listening to the consul’s speech.', latin: 'Cīvēs ōrātiōnem cōnsulis audiunt.',
    key: 'cīvēs [ōrātiōnem cōnsulis] audiunt' },
  { id: 'e67', chapter: 9, english: 'I know that the woman is coming.', latin: 'Sciō mulierem venīre.', key: '(ego) sciō mulierem venīre' },
  { id: 'e68', chapter: 9, english: 'You do not believe the consul.', latin: 'Cōnsulī nōn crēdis.', key: '(tū) cōnsulī nōn crēdis' },
  { id: 'e69', chapter: 9, english: 'You all hear the animals in the sea.', latin: 'Animālia in marī audītis.',
    key: '(vōs) animālia <in marī> audītis' },
  { id: 'e70', chapter: 9, english: 'The men are carrying weapons out of the city.', latin: 'Virī arma ex urbe gerunt.',
    key: 'virī arma <ē/ex urbe> gerunt' },
  { id: 'e71', chapter: 9, english: 'The citizen feels great fear.', latin: 'Cīvis māgnum timōrem sentit.', key: 'cīvis [māgnum timōrem] sentit' },
  { id: 'e72', chapter: 9, english: 'The woman’s body is in pain.', latin: 'Corpus mulieris dolet.', key: '[corpus mulieris] dolet' },

  // ---------- Chapter 10 ----------
  { id: 'e73', chapter: 10, english: 'The brave soldiers are not fleeing.', latin: 'Mīlitēs fortēs nōn fugiunt.', key: '[mīlitēs fortēs] nōn fugiunt' },
  { id: 'e74', chapter: 10, english: 'We want to build a temple for the god.', latin: 'Deō templum aedificāre cupimus.',
    key: '(nōs) deō templum aedificāre cupimus' },
  { id: 'e75', chapter: 10, english: 'The enemies are destroying the famous city with flames.', latin: 'Hostēs urbem celebrem flammīs dēlent.',
    key: 'hostēs [urbem celebrem] flammīs dēlent' },
  { id: 'e76', chapter: 10, english: 'You are giving a gift to the fortunate boy.', latin: 'Puerō fēlīcī dōnum dās.', key: '(tū) [puerō fēlīcī] dōnum dās' },
  { id: 'e77', chapter: 10, english: 'I am capturing the brave horse.', latin: 'Equum fortem capiō.', key: '(ego) [equum fortem] capiō' },
  { id: 'e78', chapter: 10, english: 'You all are neither fleeing nor fighting.', latin: 'Nec fugitis nec pugnātis.',
    key: '(vōs) <nec fugitis> <nec pugnātis>' },
  { id: 'e79', chapter: 10, english: 'Few soldiers want danger.', latin: 'Paucī mīlitēs perīculum cupiunt.', key: '[paucī mīlitēs] perīculum cupiunt' },
  { id: 'e80', chapter: 10, english: 'The fortunate man does not fear the night.', latin: 'Vir fēlīx noctem nōn timet.', key: '[(vir) fēlīx] noctem nōn timet' },

  // ---------- Chapter 11 ----------
  { id: 'e81', chapter: 11, english: 'The queen was sending a letter.', latin: 'Rēgīna epistulam mittēbat.' },
  { id: 'e82', chapter: 11, english: 'I was observing the storm from the cave.', latin: 'Tempestātem ex spēluncā cōnspiciēbam.',
    key: '(ego) tempestātem <ē/ex spēluncā> cōnspiciēbam' },
  { id: 'e83', chapter: 11, english: 'Were you afraid of the cruel queen? (Use -ne.)', latin: 'Timēbāsne rēgīnam crūdēlem?',
    key: '?(tū) timēbās [rēgīnam crūdēlem]' },
  { id: 'e84', chapter: 11, english: 'We used to walk together in the forest.', latin: 'Ūnā in silvā ambulābāmus.', key: '(nōs) ūnā <in silvā> ambulābāmus' },
  { id: 'e85', chapter: 11, english: 'You all were abandoning the new city.', latin: 'Urbem novam relinquēbātis.', key: '(vōs) [urbem novam] relinquēbātis' },
  { id: 'e86', chapter: 11, english: 'The forest was burning.', latin: 'Silva ārdēbat.' },
  { id: 'e87', chapter: 11, english: 'The sailors and the soldiers were being sent to the city. (Use -que.)', latin: 'Nautae mīlitēsque ad urbem mittēbantur.',
    key: '[nautae & mīlitēs] <ad/in urbem> mittēbantur' },
  { id: 'e88', chapter: 11, english: 'The queen also was being held by grief.', latin: 'Rēgīna quoque dolōre tenēbātur.',
    key: 'rēgīna \'quoque dolōre tenēbātur' },

  // ---------- Chapter 12 ----------
  { id: 'e89', chapter: 12, english: 'We are showing our city to you.', latin: 'Tibi urbem nostram ostendimus.', key: '(nōs) tibi [urbem nostram] ostendimus' },
  { id: 'e90', chapter: 12, english: 'The fire was consuming the king’s right hand.', latin: 'Ignis dextram rēgis cōnsūmēbat.',
    key: 'ignis [dextram rēgis] cōnsūmēbat' },
  { id: 'e91', chapter: 12, english: 'I am immediately putting the letter there.', latin: 'Epistulam ibi statim pōnō.', key: '(ego) epistulam ibi statim pōnō' },
  { id: 'e92', chapter: 12, english: 'You all do not fear our anger.', latin: 'Īram nostram nōn timētis.', key: '(vōs) [īram nostram] nōn timētis' },
  { id: 'e93', chapter: 12, english: 'Your name is similar to my name.', latin: 'Nōmen tuum nōminī meō simile est.',
    key: '[nōmen tuum] [nōminī meō] simile est' },
  { id: 'e94', chapter: 12, english: 'They are not killing her.', latin: 'Eam nōn occīdunt.', key: '(eī/iī) eam nōn occīdunt' },
  { id: 'e95', chapter: 12, english: 'You are doing it near the fire.', latin: 'Id prope ignem facis.', key: '(tū) id <prope ignem> facis' },
  { id: 'e96', chapter: 12, english: 'He was showing them the great force of the sea.', latin: 'Eīs vim māgnam maris ostendēbat.',
    key: '(is) eīs/iīs [vim māgnam maris] ostendēbat' },

  // ---------- Chapter 13 ----------
  { id: 'e97', chapter: 13, english: 'The learned judges are asking about everything.', latin: 'Iūdicēs doctī dē omnibus rogant.',
    key: '[iūdicēs doctī] <dē omnibus> rogant' },
  { id: 'e98', chapter: 13, english: 'Do not ask me, judge!', latin: 'Nōlī mē rogāre, iūdex!', key: '*iūdex nōlī mē rogāre' },
  { id: 'e99', chapter: 13, english: 'Friends, walk with me!', latin: 'Ambulāte mēcum, amīcī!' },
  { id: 'e100', chapter: 13, english: 'The rich man loves his own little house.', latin: 'Vir dīves casam suam amat.', key: '[(vir) dīves] [casam suam] amat' },
  { id: 'e101', chapter: 13, english: 'We are answering all the judges.', latin: 'Omnibus iūdicibus respondēmus.', key: '(nōs) [omnibus iūdicibus] respondēmus' },
  { id: 'e102', chapter: 13, english: 'You all have everything, but I have nothing.', latin: 'Vōs omnia habētis, ego autem nihil habeō.',
    key: '(vōs) omnia habētis ; sed ; (ego) nihil (habeō)' },
  { id: 'e103', chapter: 13, english: 'You are staying at the judge’s house.', latin: 'Apud iūdicem manēs.', key: '(tū) <apud iūdicem> manēs' },
  { id: 'e104', chapter: 13, english: 'I do not want to ask the judge.', latin: 'Iūdicem rogāre nōlō.', key: '(ego) iūdicem rogāre nōlō' },

  // ---------- Chapter 14 ----------
  { id: 'e105', chapter: 14, english: 'I shall wait for my parents near the white tree.', latin: 'Parentēs meōs prope arborem albam exspectābō.',
    key: '(ego) [parentēs meōs] <prope arborem albam> exspectābō' },
  { id: 'e106', chapter: 14, english: 'The man who is holding the sword is a soldier.', latin: 'Vir quī gladium tenet mīles est.',
    key: '[vir {quī gladium tenet}] mīles est' },
  { id: 'e107', chapter: 14, english: 'You will see the girl whom I love.', latin: 'Puellam quam amō vidēbis.', key: '(tū) [puellam {quam (ego) amō}] vidēbis' },
  { id: 'e108', chapter: 14, english: 'We will not be able to separate the parents.', latin: 'Parentēs sēparāre nōn poterimus.',
    key: '(nōs) parentēs sēparāre nōn poterimus' },
  { id: 'e109', chapter: 14, english: 'You all will soon be loved.', latin: 'Mox amābiminī.', key: '(vōs) mox amābiminī' },
  { id: 'e110', chapter: 14, english: 'The red blood is flowing through the road.', latin: 'Sanguis ruber per viam fluit.', key: '[sanguis ruber] <per viam> fluit' },
  { id: 'e111', chapter: 14, english: 'The boys will be first.', latin: 'Puerī prīmī erunt.' },
  { id: 'e112', chapter: 14, english: 'The girls who are remaining at home will not see the sword.', latin: 'Puellae quae domī manent gladium nōn vidēbunt.',
    key: '[puellae {quae domī manent}] gladium nōn vidēbunt' },

  // ---------- Chapter 15 ----------
  { id: 'e113', chapter: 15, english: 'Who will neglect the old country house?', latin: 'Quis vīllam vetustam negleget?', key: '^quis [vīllam vetustam] negleget' },
  { id: 'e114', chapter: 15, english: 'Why will you not come to the small country house?', latin: 'Cūr ad vīllam parvam nōn veniēs?',
    key: '^cūr (tū) <ad vīllam parvam> nōn veniēs' },
  { id: 'e115', chapter: 15, english: 'What will you all say?', latin: 'Quid dīcētis?', key: '^quid (vōs) dīcētis' },
  { id: 'e116', chapter: 15, english: 'Perhaps in old age we shall live in a rustic country house.', latin: 'Fortasse in senectūte in vīllā rūsticā habitābimus.',
    key: '(nōs) fortasse <in senectūte> <in vīllā rūsticā> habitābimus' },
  { id: 'e117', chapter: 15, english: 'I shall understand the true words.', latin: 'Verba vēra intellegam.', key: '(ego) [verba vēra] intellegam' },
  { id: 'e118', chapter: 15, english: 'The old trees will stand everywhere.', latin: 'Arborēs vetustae ubīque stābunt.', key: '[arborēs vetustae] ubīque stābunt' },
  { id: 'e119', chapter: 15, english: 'Which stone are you carrying?', latin: 'Quod saxum geris?', key: '^<quod saxum> (tū) geris' },
  { id: 'e120', chapter: 15, english: 'Will the soldiers come to the country house? (Use -ne.)', latin: 'Venientne mīlitēs ad vīllam?',
    key: '?venient mīlitēs <ad vīllam>' },

  // ---------- Chapter 16 ----------
  { id: 'e121', chapter: 16, english: 'I have read your letter.', latin: 'Epistulam tuam lēgī.', key: '(ego) [epistulam tuam] lēgī' },
  { id: 'e122', chapter: 16, english: 'Did you see the smoke on the mountain? (Use -ne.)', latin: 'Vīdistīne fūmum in monte?',
    key: '?(tū) vīdistī fūmum <in monte>' },
  { id: 'e123', chapter: 16, english: 'My mother had many books.', latin: 'Mātrī meae multī librī erant.',
    key: ['[mātrī meae] [multī librī] erant/fuērunt', '[māter mea] [multōs librōs] habuit/habēbat'] },
  { id: 'e124', chapter: 16, english: 'The ash of the mountain overwhelmed the women.', latin: 'Cinis montis fēminās oppressit.',
    key: '[cinis montis] fēminās oppressit' },
  { id: 'e125', chapter: 16, english: 'We have never seen so great a fleet.', latin: 'Numquam tantam classem vīdimus.',
    key: '(nōs) numquam [tantam classem] vīdimus' },
  { id: 'e126', chapter: 16, english: 'You all stayed on the shore.', latin: 'In lītore mānsistis.', key: '(vōs) <in lītore> mānsistis' },
  { id: 'e127', chapter: 16, english: 'The sailors fled from the ships.', latin: 'Nautae ex nāvibus fūgērunt.', key: 'nautae <ē/ex/ā/ab nāvibus> fūgērunt' },
  { id: 'e128', chapter: 16, english: 'I was not able to save my uncle.', latin: 'Avunculum meum servāre nōn potuī.',
    key: '(ego) [avunculum meum] servāre nōn potuī/poteram' },

  // ---------- Chapter 17 ----------
  { id: 'e129', chapter: 17, english: 'The general had sent the soldiers to the wall.', latin: 'Imperātor mīlitēs ad mūrum mīserat.',
    key: 'imperātor mīlitēs <ad mūrum> mīserat' },
  { id: 'e130', chapter: 17, english: 'We had heard the uproar in the house.', latin: 'Tumultum in domō audīverāmus.',
    key: ['(nōs) tumultum <in domō> audīverāmus', '(nōs) tumultum domī audīverāmus'] },
  { id: 'e131', chapter: 17, english: 'I had tried to extinguish the conflagration.', latin: 'Incendium exstinguere temptāveram.',
    key: '(ego) incendium exstinguere temptāveram' },
  { id: 'e132', chapter: 17, english: 'You had lost your house.', latin: 'Domum tuam āmīserās.', key: '(tū) [domum tuam] āmīserās' },
  { id: 'e133', chapter: 17, english: 'You all had thrown stones with your hands.', latin: 'Saxa manibus iēcerātis.',
    key: '(vōs) saxa manibus (vestrīs) iēcerātis' },
  { id: 'e134', chapter: 17, english: 'The winds had fed the conflagration.', latin: 'Ventī incendium aluerant.' },
  { id: 'e135', chapter: 17, english: 'The men had run out of the houses without weapons.', latin: 'Virī ex domibus sine armīs cucurrerant.',
    key: 'virī <ē/ex domibus> <sine armīs> cucurrerant' },
  { id: 'e136', chapter: 17, english: 'The horn was in the boy’s hand.', latin: 'Cornū in manū puerī erat.', key: 'cornū <in manū puerī> erat' },

  // ---------- Chapter 18 ----------
  { id: 'e137', chapter: 18, english: 'If you wake up the father, he will not sleep. (Use the future perfect for “wake up”.)', latin: 'Sī patrem excitāveris, nōn dormiet.',
    key: '~^sī (tū) patrem excitāveris ; (is) nōn dormiet' },
  { id: 'e138', chapter: 18, english: 'If I see the goddess, I shall worship her. (Use the future perfect for “see”.)', latin: 'Sī deam vīderō, eam colam.',
    key: '~^sī (ego) deam vīderō ; eam colam' },
  { id: 'e139', chapter: 18, english: 'After midday the husband was sleeping.', latin: 'Post merīdiem marītus dormiēbat.', key: '<post merīdiem> marītus dormiēbat' },
  { id: 'e140', chapter: 18, english: 'The wife was hiding her own face.', latin: 'Uxor faciem suam occultābat.', key: 'uxor [faciem suam] occultābat' },
  { id: 'e141', chapter: 18, english: 'If you all search for your wives, you all will not sleep. (Use the future perfect for “search”.)', latin: 'Sī uxōrēs vestrās quaesīveritis, nōn dormiētis.',
    key: '~^sī (vōs) [uxōrēs vestrās] quaesīveritis ; nōn dormiētis' },
  { id: 'e142', chapter: 18, english: 'When the father exclaimed, the daughters fled.', latin: 'Cum pater exclāmāvit, fīliae fūgērunt.',
    key: '~^cum pater exclāmāvit ; fīliae fūgērunt' },
  { id: 'e143', chapter: 18, english: 'After many days we saw the father.', latin: 'Post multōs diēs patrem vīdimus.', key: '(nōs) <post multōs diēs> patrem vīdimus' },
  { id: 'e144', chapter: 18, english: 'If the girls hide the things, the goddess will not see them. (Use the future perfect for “hide”.)',
    latin: 'Sī puellae rēs occultāverint, dea eās nōn vidēbit.', key: '~^sī puellae rēs occultāverint ; dea eās nōn vidēbit' },

  // ---------- Chapter 19 ----------
  { id: 'e145', chapter: 19, english: 'This soldier was wounded in the battle.', latin: 'Hic mīles in proeliō vulnerātus est.',
    key: '[hic mīles] <in proeliō> vulnerātus est' },
  { id: 'e146', chapter: 19, english: 'The meat was cooked outside.', latin: 'Carō forīs cocta est.' },
  { id: 'e147', chapter: 19, english: 'I have been healed with these plants.', latin: 'Hīs herbīs sānātus sum.', key: '(ego) [hīs herbīs] sānātus/sānāta sum' },
  { id: 'e148', chapter: 19, english: 'You were seen among the fierce animals.', latin: 'Inter animālia ferōcia vīsus es.',
    key: '(tū) <inter animālia ferōcia> vīsus/vīsa es' },
  { id: 'e149', chapter: 19, english: 'After the camp was captured, we fled swiftly.', latin: 'Postquam castra capta sunt, celeriter fūgimus.',
    key: '~^postquam castra capta sunt ; (nōs) celeriter fūgimus' },
  { id: 'e150', chapter: 19, english: 'You all have been defeated by terrifying enemies.', latin: 'Ā hostibus terribilibus victī estis.',
    key: '(vōs) <ā hostibus terribilibus> victī/victae estis' },
  { id: 'e151', chapter: 19, english: 'These men do not have beards.', latin: 'Hī virī barbās nōn habent.', key: '[hī virī] barbās/barbam nōn habent' },
  { id: 'e152', chapter: 19, english: 'The girls’ garments have been worn out.', latin: 'Vestīmenta puellārum trīta sunt.', key: '[vestīmenta puellārum] trīta sunt' },

  // ---------- Chapter 20 ----------
  { id: 'e153', chapter: 20, english: 'That thief had been punished by the law.', latin: 'Ille fūr lēge pūnītus erat.', key: '[ille fūr] lēge pūnītus erat' },
  { id: 'e154', chapter: 20, english: 'The fruits had been taken during the night.', latin: 'Pōma noctū capta erant.' },
  { id: 'e155', chapter: 20, english: 'I think that the young man has taken the fruits.', latin: 'Putō adulēscentem pōma cēpisse.',
    key: '(ego) putō adulēscentem pōma cēpisse', order: ['adulēscentem pōma'] },
  { id: 'e156', chapter: 20, english: 'We do not lack fruit.', latin: 'Pōmīs nōn egēmus.', key: '(nōs) pōmīs/pōmō nōn egēmus' },
  { id: 'e157', chapter: 20, english: 'You had been delighted by that theft.', latin: 'Illō fūrtō dēlectātus erās.',
    key: '(tū) [illō fūrtō] dēlectātus/dēlectāta erās' },
  { id: 'e158', chapter: 20, english: 'You all were playing with those young men.', latin: 'Cum illīs adulēscentibus lūdēbātis.',
    key: '(vōs) <cum illīs adulēscentibus> lūdēbātis' },
  { id: 'e159', chapter: 20, english: 'The poor man says that he (himself) has been punished.', latin: 'Vir pauper dīcit sē pūnītum esse.',
    key: '[(vir) pauper] dīcit sē pūnītum esse' },
  { id: 'e160', chapter: 20, english: 'Those laws punish thieves.', latin: 'Illae lēgēs fūrēs pūniunt.', key: '[illae lēgēs] fūrēs pūniunt' },

  // ---------- Chapter 21 ----------
  { id: 'e161', chapter: 21, english: 'Fortune will turn the wheel.', latin: 'Fortūna rotam versābit.' },
  { id: 'e162', chapter: 21, english: 'If the riches have been snatched away, I shall not feel pain. (Use the future perfect passive.)',
    latin: 'Sī dīvitiae ēreptae erunt, nōn dolēbō.', key: '~^sī dīvitiae ēreptae erunt ; (ego) nōn dolēbō' },
  { id: 'e163', chapter: 21, english: 'We think that the boys are going to receive honors.', latin: 'Putāmus puerōs honōrēs acceptūrōs esse.',
    key: '(nōs) putāmus puerōs honōrēs acceptūrōs esse', order: ['puerōs honōrēs'] },
  { id: 'e164', chapter: 21, english: 'You will be rebuked by all.', latin: 'Ab omnibus reprehendēris.', key: '(tū) <ā/ab omnibus> reprehendēris' },
  { id: 'e165', chapter: 21, english: 'You all are wandering around the city.', latin: 'Circum urbem errātis.', key: '(vōs) <circum urbem> errātis' },
  { id: 'e166', chapter: 21, english: 'The old man is happy without any riches.', latin: 'Senex sine ūllīs dīvitiīs fēlīx est.',
    key: 'senex <sine ūllīs dīvitiīs> fēlīx est' },
  { id: 'e167', chapter: 21, english: 'The soldiers are about to descend from the mountain.', latin: 'Mīlitēs dē monte dēscēnsūrī sunt.',
    key: 'mīlitēs <dē/ē/ex monte> dēscēnsūrī sunt' },
  { id: 'e168', chapter: 21, english: 'The judge accuses the man of theft.', latin: 'Iūdex virum fūrtī accūsat.' },
];
