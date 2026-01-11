const promptInput = document.querySelector("#prompt");
const submitbutton = document.querySelector("#submit");
const chatcontainer = document.querySelector("#chat-container");
const imageinput = document.querySelector("#image-input");
const imageBtn = document.querySelector("#image-btn");
const imagePreview = document.querySelector("#image-preview");
const previewContainer = document.querySelector("#image-preview-container");


const API_KEY = "AIzaSyBBayJuXR7EI0nXjGKqRd-5UuOjRhpNCE8";

const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

let user = {
    message: "",
    file: {
        mime_type: null,
        data: null
    }
};

async function generateResponse(aiBox) {
    const textArea = aiBox.querySelector(".AI-chat-area");

    const requestOptions = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{
                parts: [
                    { text: user.message },
                    ...(user.file.data ? [{ inline_data: user.file }] : [])
                ]
            }]
        })
    };

    try {
        const response = await fetch(API_URL, requestOptions);
        const data = await response.json();

        if (!response.ok) throw new Error(data.error.message);

        const apiResponse = data.candidates[0].content.parts[0].text;
        textArea.innerText = apiResponse;
    } catch (error) {
        textArea.innerText = "Error: " + error.message;
    } finally {
        
        user.file = { mime_type: null, data: null };
        previewContainer.style.display = "none";
        chatcontainer.scrollTo({ top: chatcontainer.scrollHeight, behavior: "smooth" });
    }
}

function createChatBox(html, className) {
    const div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(className);
    return div;
}

function handleChat() {
    const message = promptInput.value.trim();
    if (!message && !user.file.data) return;

    user.message = message;

    const userHTML = `
        <img src="img1.avif" class="avatar">
        <div class="user-chat-area">
            ${user.message}
            ${user.file.data ? `<br><img src="data:${user.file.mime_type};base64,${user.file.data}" class="choose_img">` : ""}
        </div>
    `;

    chatcontainer.appendChild(createChatBox(userHTML, "userchat-box"));
    promptInput.value = "";
    chatcontainer.scrollTo({ top: chatcontainer.scrollHeight, behavior: "smooth" });

    
    setTimeout(() => {
        const aiHTML = `
            <img src="AIimage.jpg" class="avatar">
            <div class="AI-chat-area">
                <span class="loading-dots">Thinking...</span>
            </div>
        `;
        const aiBox = createChatBox(aiHTML, "aichat-box");
        chatcontainer.appendChild(aiBox);
        generateResponse(aiBox);
    }, 600);
}

imageBtn.addEventListener("click", () => imageinput.click());

imageinput.addEventListener("change", () => {
    const file = imageinput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        user.file = {
            mime_type: file.type,
            data: reader.result.split(",")[1]
        };
    
        imagePreview.src = reader.result;
        previewContainer.style.display = "block";
    };
    reader.readAsDataURL(file);
});

submitbutton.addEventListener("click", handleChat);

promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleChat();
});