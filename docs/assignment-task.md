
# Assignment received
Hi, as the response to the opening was overwhelming (more than 1000s of application), we have revised the shortlisting criteria. If interested please complete a small assignment that will also give you a feel of the role. If selected, you will continue to work starting with this game only.

This role is about teaching Maths via Games and Activities, in an interactive and playful manner. Tech you'll be using is mostly JavaScript and PHP (Wamp/lamp/xampp). We are looking to hire 4 people for the role, and 2 of these would be converted to full time after 2 months. 

Task to be submitted:
Choose any of LCM, HCF or Algebra as topic (only 1). Now you need to create any kind interactive game or activity to explain the concept to the students. Remember you are teaching to grades 4th to 7th, so you need to make it as easy and interesting as possible. Feel free to take help from AI tools like Gemini, copilot, chatgpt, deepseek, but you need to have control on the output you are sharing and comfortable to make required changes in the same, if offered the role.  

Please see for reference 1 of many WIPs for addition subtraction in Like Fractions: 
https://drive.google.com/file/d/1Bz2weSERkUSCS-0ALjsWjFs_X0esyLrU/view?usp=sharing

Please share link of the assignment file here, if shortlisted we'll reach out to you.

Thanks,
Priya
Submission deadline: 08 October, 2025


# My Sample Plan for 🎮 Math Learning Game Assignment — "LCM Master"

# XAMPP already installed on my machine with phpmyadmin.

## 👤 Candidate Details
**Name:** Utsav Mishra  
**Role Applied For:** PHP (Game-based Learning) Project  
**Email:** utsavmishraa005@gmail.com  
**LinkedIn:** [linkedin.com/in/utsav-mishra1](https://linkedin.com/in/utsav-mishra1)  
**GitHub:** [github.com/bhaktofmahakal](https://github.com/bhaktofmahakal)  
**Portfolio:** [portfolio-nine-ecru-23.vercel.app](https://portfolio-nine-ecru-23.vercel.app)

---

## 🧩 Assignment Topic
**Chosen Topic:** LCM (Least Common Multiple)  
**Game Title:** *“LCM Master – The Number Match Game”*  

---

## 🧠 Objective
To create an **interactive math game** that teaches students (Grades 4–7) the concept of **LCM** in a **fun, visual, and engaging** way using **JavaScript and PHP (or any local WAMP/LAMP server)**.  

The purpose is to make children *learn by playing*, while ensuring the app logic is easy enough to understand and modify later.

---

## 🕹️ Game Concept Overview

### 🎯 Goal of the Game
Players are shown **two random numbers** (e.g., `4` and `6`), and must **select the correct LCM** from four given options.  
Correct answers earn points, while wrong answers show the correct one with a fun emoji reaction.

### 🎨 Game Flow
1. The screen displays:  
   “Find the LCM of X and Y”
2. Four clickable answer buttons appear.  
3. The user clicks one option.
4. If correct → score increases + green “🎉 Correct!” message.  
   If wrong → red “❌ Oops!” + correct answer shown.
5. Next question appears automatically after 1.5 seconds.

---

## 🧮 Example

| Numbers | Options | Correct Answer |
|----------|----------|----------------|
| 4, 6     | 8, 10, 12, 14 | ✅ 12 |
| 3, 9     | 6, 9, 12, 15  | ✅ 9 |

---

## 🧱 Tech Stack
| Category | Tools Used |
|-----------|-------------|
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) |
| **Backend** | PHP (for local hosting or server deployment) |
| **Deployment** | XAMPP (local testing) |
| **Design** | CSS Gradients, Animations, Responsive UI |
| **Logic** | Basic Math (LCM & GCD functions) |

---

## 📂 Folder Structure
```

lcm-game/
│── index.html       # main HTML structure
│── style.css        # styling and UI design
│── script.js        # core game logic
│── assets/          # (optional) for images, sounds, etc.

````

---

## 🧩 Core Logic Explanation

### Step 1: Find the GCD
We use the **Euclidean Algorithm** recursively to find the GCD (Greatest Common Divisor).

```js
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}
````

### Step 2: Compute the LCM

Formula:
`LCM(a, b) = (a * b) / GCD(a, b)`

```js
function lcm(a, b) {
  return (a * b) / gcd(a, b);
}
```

### Step 3: Generate Random Questions

```js
const num1 = Math.floor(Math.random() * 10) + 2;
const num2 = Math.floor(Math.random() * 10) + 2;
const correct = lcm(num1, num2);
```

### Step 4: Generate Random Options

```js
let choices = [correct];
while (choices.length < 4) {
  let wrong = Math.floor(Math.random() * 60) + 5;
  if (!choices.includes(wrong)) choices.push(wrong);
}
choices.sort(() => Math.random() - 0.5);
```

### Step 5: Handle User Interaction

When the player clicks an option, it checks correctness, updates score, shows feedback, and loads the next question.

---

## 🎨 UI & Styling

* Bright, kid-friendly colors (blue gradients + rounded buttons)
* Simple readable font (`Poppins`)
* Big buttons for easy clicking on touch devices
* Animated feedback messages (Correct ✅ / Wrong ❌)

---

## 💾 How to Run Locally

### Option 1: Using Browser (No Server)

1. Download the project folder.
2. Open `index.html` in any modern browser.
3. Play instantly — no backend setup required.

### Option 2: Using WAMP/XAMPP

1. Place the folder under `www/` or `htdocs/`
2. Start Apache server.
3. Visit: `http://localhost/lcm-game`

---

## 🚀 Deployment (for Submission)

Deployed via GitHub Pages 
**Live Link:** *(to be added after deployment)*
Example:
➡️ [https://bhaktofmahakal.github.io/lcm-math-game](https://bhaktofmahakal.github.io/lcm-math-game)

---

## 🧩Enhancements 

* Add sound effects for correct/incorrect answers 🎵
* Add difficulty levels (Easy/Medium/Hard)
* Add timer or progress bar ⏱️
* Add PHP-based score saving system using MySQL
* Add small AI assistant for hints 🤖
groq api key => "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"

---

## 🏁 Conclusion

The *“LCM Master”* game demonstrates how mathematical concepts can be made interactive and enjoyable for middle school students. It reflects a balance of:

* **Frontend creativity**
* **Logical programming**
* **Education-focused design**

---

**Developed by:**
👨‍💻 *Utsav Mishra*
Frontend Engineer | Full Stack Developer
📧 [utsavmishraa005@gmail.com](mailto:utsavmishraa005@gmail.com)

```
