// ===============================
// Loading Screen
// ===============================

window.onload = function () {

    let loader = document.getElementById("loader");

    loader.style.display = "none";

};

// ===============================
// Typing Animation
// ===============================

let text = [

    "Power Engineering Student",

    "Front-End Developer",

    "Future Full Stack Developer",

    "Future UI/UX Designer"

];

let typing = document.getElementById("typing");

let textIndex = 0;

let charIndex = 0;

let deleting = false;

function typeEffect() {

    let current = text[textIndex];

    if (!deleting) {

        typing.textContent = current.substring(0, charIndex);

        charIndex++;

        if (charIndex > current.length) {

            deleting = true;

            setTimeout(typeEffect, 1200);

            return;

        }

    } else {

        typing.textContent = current.substring(0, charIndex);

        charIndex--;

        if (charIndex < 0) {

            deleting = false;

            textIndex++;

            if (textIndex == text.length) {

                textIndex = 0;

            }

        }

    }

    setTimeout(typeEffect, deleting ? 60 : 120);

}

typeEffect();

// ===============================
// Scroll Progress Bar
// ===============================

window.onscroll = function () {

    let scrollTop = document.documentElement.scrollTop;

    let scrollHeight = document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

    let progress = (scrollTop / scrollHeight) * 100;

    document.getElementById("progress-bar").style.width =
        progress + "%";

};

// ===============================
// Dark / Light Mode
// ===============================

let themeBtn = document.getElementById("theme-btn");

themeBtn.onclick = function () {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    } else {

        themeBtn.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

    }

};

// ===============================
// Back To Top Button
// ===============================

let topBtn = document.getElementById("topBtn");

window.addEventListener("scroll", function () {

    if (window.scrollY > 500) {

        topBtn.style.display = "block";

    } else {

        topBtn.style.display = "none";

    }

});

topBtn.onclick = function () {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

};

// ===============================
// Statistics Animation
// ===============================

let stats = document.querySelectorAll(".stat-card h2");

stats.forEach(function (stat) {

    let target = stat.innerHTML;

    let number = parseInt(target);

    let count = 0;

    let timer = setInterval(function () {

        count++;

        stat.innerHTML = count + "+";

        if (count >= number) {

            clearInterval(timer);

            if (target.includes("%")) {

                stat.innerHTML = "100%";

            }

        }

    }, 40);

});

// ===============================
// Fade In Sections
// ===============================

let sections = document.querySelectorAll("section");

window.addEventListener("scroll", function () {

    sections.forEach(function (section) {

        let position = section.getBoundingClientRect().top;

        let screen = window.innerHeight;

        if (position < screen - 150) {

            section.style.opacity = "1";

            section.style.transform = "translateY(0)";

        }

    });

});

// ===============================
// Contact Form
// ===============================

let form = document.querySelector("#contact-form");

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    let name = form.name.value.trim();

    let email = form.email.value.trim();

    let message = form.message.value.trim();

    if (!name || !email || !message) {

        alert("Please fill in all fields before sending.");

        return;

    }

    let button = form.querySelector("button[type=submit]");

    button.disabled = true;

    button.textContent = "Sending...";

    try {

        let response = await fetch("/api/contact", {

            method: "POST",

            headers: { "Content-Type": "application/json" },

            body: JSON.stringify({ name, email, message })

        });

        let data = await response.json();

        if (response.ok) {

            alert("Thank you! Your message has been sent successfully.");

            form.reset();

        } else {

            alert("Sorry, your message could not be sent. " +

                (data.message || "Please try again."));

        }

    } catch (error) {

        alert("Network error. Please check your connection and try again.");

    } finally {

        button.disabled = false;

        button.textContent = "Send Message";

    }

});

// ===============================
// Hero Image Hover Effect
// ===============================

let image = document.querySelector(".hero-image img");

image.addEventListener("mousemove", function () {

    image.style.transform = "scale(1.05)";

});

image.addEventListener("mouseleave", function () {

    image.style.transform = "scale(1)";

});

// ===============================
// Active Navbar Links
// ===============================

let navLinks = document.querySelectorAll("nav ul li a");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.forEach(function (item) {

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});