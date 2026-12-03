// EcoCECy - funcionalidades interactivas desarrolladas con JavaScript

// 1. Guía dinámica para clasificar residuos.
const wasteInfo = {
  papel: {number:'01 / 04',icon:'📄',title:'Papel y cartón',description:'Deposítalos limpios y secos en el contenedor destinado a papel y cartón. Evita incluir papel sanitario, servilletas sucias o cartón con grasa.',tip:'Aprovecha ambos lados de las hojas antes de reciclarlas.'},
  plastico: {number:'02 / 04',icon:'🧴',title:'Plástico',description:'Vacía los envases y revisa las indicaciones de reciclaje de tu localidad. Cuando sea posible, enjuágalos y aplástalos para ocupar menos espacio.',tip:'Prefiere botellas reutilizables y evita comprar plásticos de un solo uso.'},
  organico: {number:'03 / 04',icon:'🍎',title:'Residuos orgánicos',description:'Los restos de frutas, verduras y alimentos pueden separarse de los residuos inorgánicos. En lugares adecuados pueden aprovecharse para elaborar composta.',tip:'No mezcles los residuos orgánicos con pilas, plásticos o productos químicos.'},
  especial: {number:'04 / 04',icon:'🔋',title:'Residuos especiales',description:'Las pilas, baterías y aparatos electrónicos no deben mezclarse con la basura común. Guárdalos de forma segura y llévalos a un centro de acopio autorizado.',tip:'Pregunta en tu escuela o municipio dónde reciben pilas y electrónicos.'}
};
const wasteButtons = document.querySelectorAll('.waste-option');
wasteButtons.forEach(button => button.addEventListener('click', () => {
  wasteButtons.forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const data = wasteInfo[button.dataset.waste];
  document.getElementById('detailNumber').textContent = data.number;
  document.getElementById('detailIllustration').textContent = data.icon;
  document.getElementById('detailTitle').textContent = data.title;
  document.getElementById('detailDescription').textContent = data.description;
  document.getElementById('detailTip').textContent = data.tip;
}));

// 2. Calculadora semanal: actualiza el total en tiempo real y guarda el registro.
const ranges = [
  {input:document.getElementById('paperRange'),output:document.getElementById('paperValue')},
  {input:document.getElementById('bottleRange'),output:document.getElementById('bottleValue')},
  {input:document.getElementById('canRange'),output:document.getElementById('canValue')}
];
function updateCalculator(){
  let total = 0;
  ranges.forEach(item => { const value = Number(item.input.value); item.output.textContent = value; total += value; });
  document.getElementById('totalMaterials').textContent = total;
  const message = total >= 60 ? '¡Excelente compromiso! 🌳' : total >= 25 ? '¡Vas por buen camino! 🌱' : '¡Buen comienzo! Sigue así 🌱';
  document.getElementById('resultMessage').textContent = message;
}
ranges.forEach(item => item.input.addEventListener('input', updateCalculator));
document.getElementById('saveRecord').addEventListener('click', () => {
  const record = {paper:Number(ranges[0].input.value),bottles:Number(ranges[1].input.value),cans:Number(ranges[2].input.value),date:new Date().toLocaleDateString('es-MX')};
  try { localStorage.setItem('ecoCECyRecord', JSON.stringify(record)); document.getElementById('savedNote').textContent = `✓ Registro guardado (${record.date}). ¡Sigue sumando acciones!`; }
  catch(error) { document.getElementById('savedNote').textContent = 'No se pudo guardar en este navegador. Puedes anotar tu resultado.'; }
});
try {
  const saved = JSON.parse(localStorage.getItem('ecoCECyRecord'));
  if(saved){ ranges[0].input.value=saved.paper; ranges[1].input.value=saved.bottles; ranges[2].input.value=saved.cans; updateCalculator(); document.getElementById('savedNote').textContent=`Último registro guardado: ${saved.date}.`; }
} catch(error) { /* Si el almacenamiento está bloqueado, la calculadora sigue funcionando. */ }

// 3. Cuestionario con validación, retroalimentación y puntuación.
const questions = [
  {text:'¿Qué debes hacer antes de depositar una botella de plástico para reciclarla?',answers:['Dejarla llena de líquido','Vaciarla y, si es posible, enjuagarla','Mezclarla con restos de comida'],correct:1,explanation:'¡Correcto! Los envases deben estar vacíos y seguir las indicaciones del centro de reciclaje.'},
  {text:'¿Cuál de estos residuos puede aprovecharse para hacer composta?',answers:['Una cáscara de plátano','Una pila usada','Una botella de vidrio'],correct:0,explanation:'¡Muy bien! Algunos restos de frutas y verduras pueden convertirse en composta.'},
  {text:'¿Qué debes hacer con las pilas usadas?',answers:['Tirarlas al suelo','Quemarlas','Llevarlas a un centro de acopio adecuado'],correct:2,explanation:'¡Exacto! Las pilas requieren un manejo especial; no deben ir con la basura común.'}
];
let questionIndex = 0;
let score = 0;
let answered = false;
const questionText = document.getElementById('questionText');
const answersBox = document.getElementById('answers');
const feedback = document.getElementById('quizFeedback');
const nextButton = document.getElementById('nextQuestion');
function renderQuestion(){
  const question = questions[questionIndex]; answered = false;
  document.getElementById('questionCount').textContent = `PREGUNTA ${questionIndex+1} DE ${questions.length}`;
  document.getElementById('progressBar').style.width = `${((questionIndex+1)/questions.length)*100}%`;
  questionText.textContent = question.text; feedback.textContent = ''; nextButton.disabled = true;
  answersBox.innerHTML = '';
  question.answers.forEach((answer,index) => {
    const button = document.createElement('button'); button.className='answer'; button.textContent=answer; button.type='button';
    button.addEventListener('click', () => selectAnswer(index)); answersBox.appendChild(button);
  });
}
function selectAnswer(selected){
  if(answered) return; answered=true;
  const question=questions[questionIndex]; const buttons=answersBox.querySelectorAll('.answer');
  buttons.forEach((button,index)=>{button.disabled=true;if(index===question.correct)button.classList.add('correct');else if(index===selected)button.classList.add('incorrect');});
  if(selected===question.correct){score++;feedback.textContent=question.explanation;}else{feedback.textContent=`No pasa nada. ${question.explanation}`;}
  nextButton.disabled=false;
  nextButton.innerHTML=questionIndex===questions.length-1?'Ver resultado <span>→</span>':'Siguiente pregunta <span>→</span>';
}
nextButton.addEventListener('click',()=>{
  if(!answered)return;
  if(questionIndex<questions.length-1){questionIndex++;renderQuestion();}
  else{document.querySelector('.quiz-progress').hidden=true;questionText.hidden=true;answersBox.hidden=true;feedback.hidden=true;nextButton.hidden=true;document.getElementById('quizFinish').hidden=false;document.getElementById('finalScore').textContent=`Obtuviste ${score} de ${questions.length} respuestas correctas`;}
});
document.getElementById('restartQuiz').addEventListener('click',()=>{questionIndex=0;score=0;document.querySelector('.quiz-progress').hidden=false;questionText.hidden=false;answersBox.hidden=false;feedback.hidden=false;nextButton.hidden=false;document.getElementById('quizFinish').hidden=true;renderQuestion();});
renderQuestion();

// 4. Menú adaptable para pantallas pequeñas.
const menuToggle=document.getElementById('menuToggle');
const mainNav=document.getElementById('mainNav');
menuToggle.addEventListener('click',()=>{const isOpen=mainNav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(isOpen));menuToggle.textContent=isOpen?'✕':'☰';});
mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mainNav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.textContent='☰';}));
