// DOM Elements
const passwordField = document.getElementById("password");
const copyBtn = document.getElementById("copyBtn");
const copyMessage = document.getElementById("copyMessage");

const lengthSlider = document.getElementById("lengthSlider");
const lengthValue = document.getElementById("lengthValue");

const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");

const generateBtn = document.getElementById("generateBtn");

const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");

const warningMessage = document.getElementById("warningMessage");

// Character sets
const characterSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*"
};

// Secure random integer (unbiased rejection sampling)
function secureRandomInt(max) {
  if (!Number.isSafeInteger(max) || max <= 0 || max > 256) {
    throw new Error("Invalid random range");
  }

  const range = 256;
  const limit = range - (range % max);
  const randomByte = new Uint8Array(1);

  do {
    window.crypto.getRandomValues(randomByte);
  } while (randomByte[0] >= limit);

  return randomByte[0] % max;
}

// Random character from a set
function getRandomCharacter(characters) {
  return characters[secureRandomInt(characters.length)];
}

// Shuffle array securely
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

// Get selected character sets
function getSelectedSets() {
  const sets = [];

  if (uppercaseCheckbox.checked) {
    sets.push(characterSets.uppercase);
  }

  if (lowercaseCheckbox.checked) {
    sets.push(characterSets.lowercase);
  }

  if (numbersCheckbox.checked) {
    sets.push(characterSets.numbers);
  }

  if (symbolsCheckbox.checked) {
    sets.push(characterSets.symbols);
  }

  return sets;
}

// Ensure at least one checkbox is selected
function validateOptions() {
  if (
    !uppercaseCheckbox.checked &&
    !lowercaseCheckbox.checked &&
    !numbersCheckbox.checked &&
    !symbolsCheckbox.checked
  ) {
    lowercaseCheckbox.checked = true;
    warningMessage.textContent =
      "At least one option is required. Lowercase letters have been selected.";

    return false;
  }

  warningMessage.textContent = "";
  return true;
}

// Generate password
function generatePassword() {
  validateOptions();

  const length = Number(lengthSlider.value);
  const selectedSets = getSelectedSets();

  // Guarantee at least one character from each selected set
  let passwordCharacters = selectedSets.map(set =>
    getRandomCharacter(set)
  );

  // Combine selected character sets
  const combinedCharacters = selectedSets.join("");

  // Fill remaining password length
  while (passwordCharacters.length < length) {
    passwordCharacters.push(
      getRandomCharacter(combinedCharacters)
    );
  }

  // Shuffle so guaranteed characters aren't predictable in position
  passwordCharacters = shuffleArray(passwordCharacters);

  const password = passwordCharacters.join("");

  passwordField.value = password;

  updateStrength(password.length, selectedSets.length);

  copyMessage.textContent = "";
}

// Strength calculation
function updateStrength(length, selectedTypes) {
  let score = 0;

  if (length >= 8) score++;
  if (length >= 12) score++;
  if (length >= 16) score++;

  if (selectedTypes >= 2) score++;
  if (selectedTypes >= 3) score++;
  if (selectedTypes === 4) score++;

  if (score <= 2) {
    strengthText.textContent = "Weak";
    strengthText.style.color = "#f87171";

    strengthBar.style.width = "33%";
    strengthBar.style.background = "#ef4444";
  } else if (score <= 4) {
    strengthText.textContent = "Medium";
    strengthText.style.color = "#fbbf24";

    strengthBar.style.width = "66%";
    strengthBar.style.background = "#f59e0b";
  } else {
    strengthText.textContent = "Strong";
    strengthText.style.color = "#4ade80";

    strengthBar.style.width = "100%";
    strengthBar.style.background = "#22c55e";
  }
}

// Copy password
async function copyPassword() {
  const password = passwordField.value;

  if (!password) {
    copyMessage.textContent = "Generate a password first.";
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    copyMessage.textContent = "Copied!";
  } catch (error) {
    // Fallback for browsers where clipboard access is unavailable
    passwordField.focus();
    passwordField.select();

    const copied = document.execCommand("copy");

    copyMessage.textContent = copied
      ? "Copied!"
      : "Unable to copy. Please copy manually.";
  }

  setTimeout(() => {
    copyMessage.textContent = "";
  }, 2000);
}

// Slider updates
lengthSlider.addEventListener("input", () => {
  lengthValue.textContent = lengthSlider.value;

  if (passwordField.value) {
    generatePassword();
  }
});

// Checkbox changes
[
  uppercaseCheckbox,
  lowercaseCheckbox,
  numbersCheckbox,
  symbolsCheckbox
].forEach(checkbox => {
  checkbox.addEventListener("change", () => {
    validateOptions();

    if (passwordField.value) {
      generatePassword();
    }
  });
});

// Button events
generateBtn.addEventListener("click", generatePassword);
copyBtn.addEventListener("click", copyPassword);

// Initial password
generatePassword();