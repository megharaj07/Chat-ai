const chatBox = document.getElementById("chat-box");
let voiceMode = false;

// load saved chat on refresh
window.onload = function(){
  const saved = localStorage.getItem("chat");
  if(saved){
    chatBox.innerHTML = saved;
  }
}

// save chat
function saveChat(){
  localStorage.setItem("chat", chatBox.innerHTML);
}

// typing effect (AI response)
function typeEffect(text){

  const msgDiv = document.createElement("div");
  msgDiv.className = "bot";
  chatBox.appendChild(msgDiv);

  let i = 0;

  const interval = setInterval(() => {

    // preserve spaces + line breaks
    msgDiv.innerHTML = text.substring(0, i)
      .replace(/\n/g, "<br>")
      .replace(/  /g, " &nbsp;");

    i++;

    if(i > text.length){
      clearInterval(interval);
      saveChat();
    }

    chatBox.scrollTop = chatBox.scrollHeight;

  }, 20);

}

// send text message
async function sendMessage(){

const input = document.getElementById("message");
const message = input.value;

if(message === "") return;

// show user message
chatBox.innerHTML += `<div class="user">${message}</div>`;
input.value="";
saveChat();

chatBox.scrollTop = chatBox.scrollHeight;

// typing indicator
const typingDiv = document.createElement("div");
typingDiv.className = "bot";
typingDiv.innerText = "Typing...";
chatBox.appendChild(typingDiv);

try{

const response = await fetch("http://localhost:5000/chat",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({message})
});

const data = await response.json();

// remove typing indicator
typingDiv.remove();

// animated AI response
typeEffect(data.reply);

// speak only if voice mode
if(voiceMode){
speakText(data.reply);
voiceMode = false;
}

}catch(error){
console.log(error);
typingDiv.innerText = "Error connecting to server";
}

}


// 🎤 Voice Recognition
function startListening(){

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

if(!SpeechRecognition){
alert("Speech recognition not supported in this browser");
return;
}

const recognition = new SpeechRecognition();

recognition.lang = "en-US";
recognition.interimResults = false;

recognition.start();

console.log("Listening...");

// voice result
recognition.onresult = function(event){

const transcript = event.results[0][0].transcript;

document.getElementById("message").value = transcript;

voiceMode = true;

sendMessage();
};

// error handling
recognition.onerror = function(event){
console.error("Speech recognition error:", event.error);
};

}


// Speak response
function speakText(text){

const speech = new SpeechSynthesisUtterance(text);

speech.lang = "en-US";

window.speechSynthesis.speak(speech);

}

const inputField = document.getElementById("message");

// Enter to send, Shift+Enter for new line
inputField.addEventListener("keydown", function(event){
  if(event.key === "Enter" && !event.shiftKey){
    event.preventDefault();
    sendMessage();
  }
});

inputField.addEventListener("input", function(){
  this.style.height = "auto";
  this.style.height = this.scrollHeight + "px";
});

function newChat(){
  chatBox.innerHTML = "";          // clear UI
  localStorage.removeItem("chat"); // clear saved chat
}