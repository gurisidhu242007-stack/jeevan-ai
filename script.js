// ================= GLOBAL =================
let mode = "";
let data = {};

// LOAD DATA
fetch("data.json")
.then(res => res.json())
.then(json => data = json);

// ================= MODE =================
function setMode(m){
  mode = m;
  document.getElementById("modeSelect").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("modeTitle").innerText = m.toUpperCase() + " MODE";
}

// ================= KEYWORD MAP (MAIN FIX) =================
const keywordMap = {
  "heart": "heart attack",
  "attack": "heart attack",
  "chest": "heart attack",

  "stroke": "stroke",
  "brain": "stroke",

  "bleed": "bleeding",
  "blood": "bleeding",

  "burn": "burn",

  "fracture": "fracture",
  "broken": "fracture",

  "snake": "snakebite",

  "choking": "choking",

  "asthma": "asthma",
  "breathing": "cpr",
  "unconscious": "cpr",

  "fever": "fever",
  "temperature": "fever",

  "poison": "poison",

  "drowning": "drowning",

  "shock": "shock",

  "allergy": "allergy",

  "diabetes": "diabetes",
  "sugar": "diabetes"
};

// ================= MAIN FUNCTION =================
function startEmergency(){

  let input = document.getElementById("description").value.toLowerCase();

  speechSynthesis.cancel();
  document.getElementById("status").innerHTML = "";

  if(input === ""){
    askQuestions();
    return;
  }

  // 🟢 ONLINE MODE → AI RESPONSE
  if(mode === "online"){
    generateAIResponse(input);
  }

  // 🔴 OFFLINE MODE → LIMITED DATA
  else{
    let foundKey = null;

    for(let word in keywordMap){
      if(input.includes(word)){
        foundKey = keywordMap[word];
        break;
      }
    }

    if(foundKey && data[foundKey]){
      show(data[foundKey], foundKey);
    } else {
      askQuestions();
    }
  }

  document.getElementById("description").value = "";
}

// ================= SHOW =================
function show(obj, name){

  let status = document.getElementById("status");
  let age = document.getElementById("ageGroup").value;

  let color = "green";
  if(obj.danger.includes("🔴")) color = "red";
  else if(obj.danger.includes("🟡")) color = "orange";

  status.innerHTML = `
    <h2 style="color:${color}">${obj.danger}</h2>
    <h3>${name.toUpperCase()} (${age.toUpperCase()})</h3>
    <h3>🩺 Steps to Follow:</h3>
  `;

  obj.steps.forEach((step, i)=>{
    let modifiedStep = step;

    // AGE MODIFICATION
    if(age === "child"){
      modifiedStep += " (Be very gentle, child care needed)";
    }

    if(age === "elderly"){
      modifiedStep += " (High risk, act quickly)";
    }

    let text = `STEP ${i+1}: ${modifiedStep}`;

    status.innerHTML += `<p>${text}</p>`;
    speak(text);
  });

  status.innerHTML += `
    <hr>
    <h3>📊 Monitoring</h3>
    <p>Condition: ${name}</p>
    <p>Age Group: ${age}</p>
    <p>Risk Level: ${obj.danger}</p>
  `;
}

// ================= QUESTIONS =================
function askQuestions(){
  let status = document.getElementById("status");

  status.innerHTML = `
    <h3>Answer these:</h3>
    <p>Is patient conscious?</p>
    <p>Is patient breathing?</p>
    <p>Is there bleeding?</p>
  `;
}

// ================= VOICE =================
function startVoice(){
  let recognition = new webkitSpeechRecognition();
  recognition.lang = "en-IN";
  recognition.start();

  recognition.onresult = function(e){
    let text = e.results[0][0].transcript;
    document.getElementById("description").value = text;
    startEmergency();
  };
}

// ================= SPEAK =================
function speak(text){
  speechSynthesis.cancel();
  let speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-IN";
  speechSynthesis.speak(speech);
}

// ================= HELP =================
function findHelp(){
  if(mode === "online"){
    window.open("https://www.google.com/maps/search/hospital+near+me");
  } else {
    alert("📞 Call 108 Emergency");
  }
}

// ================= CAMERA =================
function startCamera(){
  if(mode !== "online"){
    alert("Camera works only in online mode");
    return;
  }

  navigator.mediaDevices.getUserMedia({video:true})
  .then(stream=>{
    let video = document.createElement("video");
    video.srcObject = stream;
    video.autoplay = true;
    video.style.width = "100%";
    document.body.appendChild(video);
  });
}
function generateAIResponse(input){

  let status = document.getElementById("status");
  let age = document.getElementById("ageGroup").value;

  let steps = [
    "Keep patient calm",
    "Ensure hydration",
    "Monitor condition",
    "Avoid stress",
    "Seek medical help if needed"
  ];

  // AGE BASED MODIFICATION
  if(age === "child"){
    steps.push("Ensure child is supervised at all times");
  }

  if(age === "elderly"){
    steps.push("High risk: Immediate doctor consultation recommended");
  }

  status.innerHTML = `
    <h2 style="color:blue">🌐 ONLINE AI RESPONSE</h2>
    <h3>Condition: ${input}</h3>
    <h3>Age Group: ${age}</h3>
    <h3>🩺 Suggested Actions:</h3>
  `;

  steps.forEach((step, i)=>{
    let text = `STEP ${i+1}: ${step}`;
    status.innerHTML += `<p>${text}</p>`;
    speak(text);
  });
}
const diseases = {
  "heart attack": {
    keywords: ["chest pain", "pressure", "left arm pain", "breathless"],
    level: "critical",
    steps: [
      "Call emergency services immediately",
      "Make patient sit down",
      "Loosen tight clothes",
      "Give aspirin if available"
    ]
  },
  "bleeding": {
    keywords: ["blood", "bleeding", "cut", "injury"],
    level: "critical",
    steps: [
      "Apply direct pressure",
      "Use clean cloth or bandage",
      "Elevate wound",
      "Do not remove deep objects"
    ]
  }
};
function detectDisease(input) {
  input = input.toLowerCase();

  for (let disease in diseases) {
    for (let keyword of diseases[disease].keywords) {
      if (input.includes(keyword)) {
        return diseases[disease];
      }
    }
  }
  return null;
}
function getResponse(input) {
  const result = detectDisease(input);

  if (!result) {
    return "Sorry, I couldn't detect the condition. Try describing symptoms clearly.";
  }

  return `
  ⚠️ Condition: ${result.level.toUpperCase()}
  Steps:
  ${result.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}
  `;
}
const diseaseList = Object.keys(diseases);
function searchDisease(query) {
  return diseaseList.filter(d =>
    d.toLowerCase().includes(query.toLowerCase())
  );
}