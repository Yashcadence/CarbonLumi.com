const RECEIVER_EMAIL = "yashwanthc2k10@gmail.com";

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
    const response = await fetch("https://formsubmit.co/ajax/" + RECEIVER_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name,
        email: email,      // so replying goes straight to the visitor
        message: message,
        _subject: "Contact form message from " + name + " (Carbon Lumi website)",
        _template: "table",
        _captcha: "false"
      })
    });
    const result = await response.json().catch(function () { return {}; });

    if (!response.ok || String(result.success) === "false") {
      throw new Error("Send failed");
    }
    status.textContent = "Thank you! Your message has been sent.";
    form.reset();
  } catch (error) {
    status.textContent = "Sorry, your message could not be sent. Please try again, or email us directly.";
  }

  sendButton.disabled = false;
});
