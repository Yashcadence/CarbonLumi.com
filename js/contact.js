 const ACCESS_KEY = "19769ee0-637a-4226-be20-4d0a7009cb28";
const OUR_EMAIL = "admin.carbonlumi@gmail.com";
 
document.getElementById("contactForm").addEventListener("submit", async function (event) {
  event.preventDefault();
 
  const form = event.target;
  const sendButton = form.querySelector("button[type=submit]");
  const status = document.getElementById("status");
 
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
 
  sendButton.disabled = true;
  status.hidden = false;
  status.textContent = "Sending…";
 
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: "Contact form message from " + name + " (Carbon Lumi website)",
        name: name,
        email: email,    
        message: message
      })
    });
    const result = await response.json().catch(function () { return {}; });
 
    if (!response.ok || result.success !== true) {
      throw new Error(result.message || "the service answered with status " + response.status);
    }
    status.textContent = "Thank you! Your message has been sent.";
    form.reset();
  } catch (error) {
    console.error("Contact form problem:", error);
    status.textContent = "Sorry, your message could not be sent (" + error.message + "). Please try again, or email us at " + OUR_EMAIL + ".";
  }
 
  sendButton.disabled = false;
});