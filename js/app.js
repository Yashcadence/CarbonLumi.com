const countrySelect = document.getElementById("country");
const questionsForm = document.getElementById("questions");
const resultsSection = document.getElementById("results");

let barChart = null;
let doughnutChart = null;

COUNTRIES.slice().sort(function (a, b) {
  return a.name.localeCompare(b.name);
}).forEach(function (country) {
  countrySelect.add(new Option(country.name, country.name));
});

const DIET_KG = {
  meat_every_meal: 3300,
  meat_daily:      2700,
  meat_twice_week: 2000,
  meat_once_week:  1700,
  no_beef:         1500,
  vegetarian:      1400,
  vegan:           1000
};

const LOCAL_FOOD_SAVING = { never: 0, sometimes: 0.03, often: 0.07, always: 0.12 };

const WASTE_EFFECT = 0.5;

const KG_PER_USD_EATING_OUT = 0.6;

const KG_PER_KM = {
  car_petrol:   0.17,
  car_diesel:   0.16,
  car_hybrid:   0.105,
  car_electric: 0.05,
  motorbike:    0.11
};

const DEFAULT_KM_PER_WEEK = 200;

const KG_PER_HOUR_TRAIN = 2.1;
const KG_PER_HOUR_BUS   = 4.0;

const KG_PER_FLIGHT_HOME_COUNTRY = 400;
const KG_PER_FLIGHT_ABROAD       = 1600;

const HOUSE_KG = { detached: 4500, semi: 3600, terraced: 3000, apartment: 2200, other: 1800 };
const EXTRA_KG_PER_BEDROOM_ABOVE_2 = 300;
const MIN_HOUSEHOLD_KG = 500;

const HEATING_COOLING_FACTOR = {
  gas: 1, oil: 1.25, electric: 0.9, heat_pump: 0.4, wood: 0.5, district: 0.8, none: 0.2,
  ac_most_rooms: 1.2, ac_some_rooms: 0.8, fans_only: 0.4, natural: 0.2
};

const STANDBY_FACTOR = { always: 0.92, sometimes: 1, rarely: 1.08 };

const KG_PER_ITEM = { tv: 350, largeAppliance: 500, phone: 70, gadget: 300 };

const KG_PER_USD = { clothes: 0.5, pets: 0.35, health: 0.25, mobileContract: 0.1, hobbies: 0.3 };

const DAIRY_KG = { none: 0, little: 200, some: 450, lots: 800 };

const CAR_SIZE_FACTOR = { small: 0.85, medium: 1, large: 1.3 };

const MAX_CAR_OCCUPANTS = 8;

const FLIGHT_CLASS_FACTOR = { economy: 1, premium: 1.6, business: 2.9 };

const INSULATION_FACTOR = { poor: 1.15, average: 1, good: 0.85 };

const GREEN_ENERGY_FACTOR = { all: 0.8, some: 0.9, none: 1 };

const SECOND_HAND_FACTOR = { none: 1, some: 0.9, most: 0.75 };

function factorFor(table, key) {
  return key in table ? table[key] : 1;
}

function buildQuestions(country) {
  const money = "(" + country.currency + ")";

  let heatingLabel = "How do you heat your home?";
  let heatingOptions = [
    ["gas",       "Gas"],
    ["oil",       "Oil"],
    ["electric",  "Electric heaters"],
    ["heat_pump", "Heat pump"],
    ["wood",      "Wood or biomass"],
    ["district",  "District heating"],
    ["none",      "No heating"]
  ];
  if (country.climate === "hot") {
    heatingLabel = "How do you cool your home?";
    heatingOptions = [
      ["ac_most_rooms", "Air conditioning in most rooms"],
      ["ac_some_rooms", "Air conditioning in one or two rooms"],
      ["fans_only",     "Fans only"],
      ["natural",       "Natural ventilation only"]
    ];
  }

  return [
    {
      title: "Food",
      icon: "food",
      questions: [
        { id: "diet", required: true, type: "select",
          label: "Which best describes your diet?",
          options: [
            ["meat_every_meal", "Meat at every meal"],
            ["meat_daily",      "Meat every day"],
            ["meat_twice_week", "Meat twice a week"],
            ["meat_once_week",  "Meat once a week"],
            ["no_beef",         "No beef"],
            ["vegetarian",      "Vegetarian"],
            ["vegan",           "Vegan"]
          ] },
        { id: "eatOutWeekly", type: "number",
          label: "How much do you spend in restaurants and takeaways in a week? " + money },
        { id: "wastePercent", type: "number", max: 100,
          label: "What percentage of the food on your plate gets wasted? (0 to 100)" },
        { id: "local", type: "select",
          label: "How often do you buy locally sourced food (not imported from another country)?",
                    options: [["never", "Never"], ["sometimes", "Sometimes"], ["often", "Often"], ["always", "Always"]] },
        { id: "dairy", type: "select",
          label: "How much dairy (milk, cheese, yoghurt) do you have?",
          options: [["none", "None"], ["little", "A little, a few times a week"], ["some", "Some, most days"], ["lots", "A lot, several times a day"]] }
      ]
    },
    {
      title: "Home",
      icon: "home",
      questions: [
        { id: "house", required: true, type: "select",
          label: "What kind of house do you live in?",
          options: [
            ["detached",  "Detached house"],
            ["semi",      "Semi-detached house"],
            ["terraced",  "Terraced house"],
            ["apartment", "Apartment or flat"],
            ["other",     "Other"]
          ] },
        { id: "bedrooms", required: true, type: "number", min: 1,
          label: "How many bedrooms does your home have?" },
        { id: "people", required: true, type: "number", min: 1,
          label: "How many people live in your home (including you)?" },
        { id: "adults", required: true, type: "number", min: 1,
          label: "How many of them are aged above 17?" },
        { id: "heating", type: "select", label: heatingLabel, options: heatingOptions },
        { id: "insulation", type: "select",
          label: "How well insulated is your home?",
          options: [["poor", "Poorly (draughty, single glazing)"], ["average", "About average"], ["good", "Well (double glazing, loft and wall insulation)"]] },
        { id: "greenEnergy", type: "select",
          label: "Is your electricity from renewable sources?",
          options: [["all", "Yes, all of it"], ["some", "Some of it"], ["none", "No, or I am not sure"]] },
        { id: "standby", type: "select",
          label: "Do you regularly turn off lights and avoid leaving appliances on standby?",
          options: [["always", "Yes, always"], ["sometimes", "Sometimes"], ["rarely", "Rarely"]] }
      ]
    },
    {
      title: "Things you buy",
      icon: "shop",
      questions: [
        { id: "tv", type: "number",
          label: "In the last 12 months, how many TVs or monitors did you buy?" },
        { id: "largeAppliance", type: "number",
          label: "In the last 12 months, how many fridges, washing machines or other large appliances did you buy?" },
        { id: "phone", type: "number",
          label: "In the last 12 months, how many mobile phones did you buy?" },
        { id: "gadget", type: "number",
          label: "In the last 12 months, how many laptops, tablets or other gadgets did you buy?" },
        { id: "clothes", type: "number",
          label: "How much do you spend on clothes in a month? " + money },
        { id: "pets", type: "number",
          label: "How much do you spend on pets and pet food in a month? " + money },
        { id: "health", type: "number",
          label: "How much do you spend on health and grooming in a month? " + money },
        { id: "mobileContract", type: "number",
          label: "How much do you spend on mobile contracts in a month? " + money },
        { id: "hobbies", type: "number",
          label: "How much do you spend on hobbies in a month? " + money },
        { id: "secondHand", type: "select",
          label: "How much of what you buy is second-hand?",
          options: [["none", "None"], ["some", "Some of it"], ["most", "Most of it"]] }
      ]
    },
    {
      title: "Travel",
      icon: "transport",
      questions: [
        { id: "mode", required: true, type: "select",
          label: "What is your most preferred mode of transport?",
          options: [
            ["car_petrol",   "Car (petrol)"],
            ["car_diesel",   "Car (diesel)"],
            ["car_hybrid",   "Car (hybrid)"],
            ["car_electric", "Car (electric)"],
            ["motorbike",    "Motorbike"],
            ["train",        "Train"],
            ["bus",          "Bus"],
            ["walk_cycle",   "Walking or cycling"]
          ] },
        { id: "carKmWeekly", type: "number",
          label: "If you drive or ride, how many kilometres do you travel in a week? (If you skip this we assume " + DEFAULT_KM_PER_WEEK + " km.)" },
        { id: "carsize", type: "select",
          label: "If you drive, what size is your car?",
          options: [["small", "Small"], ["medium", "Medium"], ["large", "Large or SUV"]] },
        { id: "carOccupancy", type: "number", min: 1, max: 8,
          label: "On a typical trip, how many people are in your car, including you?" },
        { id: "trainHours", type: "number",
          label: "TRAIN: how many hours do you travel by train in a week?" },
        { id: "busHours", type: "number",
          label: "BUS: how many hours do you travel by bus in a week?" },
        { id: "flightsHome", type: "number",
          label: "How many return flights do you take each year within your home country?" },
        { id: "flightsAbroad", type: "number",
          label: "How many return flights do you take each year outside your home country?" },
        { id: "flightClass", type: "select",
          label: "When you fly, which seats do you usually book?",
          options: [["economy", "Economy"], ["premium", "Premium economy"], ["business", "Business or first"]] }
      ]
    }
  ];
}

function buildQuestionHtml(question) {
  let field;

  if (question.type === "select") {
    const blankText = question.required ? "Select…" : "Skip this question";
    let optionsHtml = '<option value="">' + blankText + "</option>";
    question.options.forEach(function (option) {
      optionsHtml += '<option value="' + option[0] + '">' + option[1] + "</option>";
    });
    field = '<select id="' + question.id + '" name="' + question.id + '"' +
            (question.required ? " required" : "") + ">" + optionsHtml + "</select>";
  } else {
    const min = question.min !== undefined ? question.min : 0;
    const max = question.max !== undefined ? ' max="' + question.max + '"' : "";
    field = '<input type="number" id="' + question.id + '" name="' + question.id + '"' +
            ' min="' + min + '"' + max + ' step="any"' +
            (question.required ? " required" : "") + ">";
  }

  const optionalNote = question.required ? "" : " <small>(optional)</small>";
  return '<label for="' + question.id + '">' + question.label + optionalNote + field + "</label>";
}

function showQuestions(country) {
  let html = "";
  buildQuestions(country).forEach(function (section) {
    html += "<fieldset>";
    html += '<legend><img src="images/icon-' + section.icon + '.svg" alt="">' + section.title + "</legend>";
    section.questions.forEach(function (question) {
      html += buildQuestionHtml(question);
    });
    html += "</fieldset>";
  });
  html += '<div id="formErrors" class="error" role="alert" hidden></div>';
  html += '<button class="btn" type="submit">Calculate my footprint</button>';

  questionsForm.innerHTML = html;
  questionsForm.hidden = false;
}

function findCountry(name) {
  return COUNTRIES.find(function (c) { return c.name === name; });
}

function validateAnswers(answers) {
  const problems = [];
  const people = parseFloat(answers.people);
  const adults = parseFloat(answers.adults);
  const waste  = parseFloat(answers.wastePercent);

  if (!isNaN(people) && !isNaN(adults) && adults > people) {
    problems.push("The number of adults cannot be more than the number of people in your home.");
  }
  if (!isNaN(waste) && (waste < 0 || waste > 100)) {
    problems.push("Food wasted must be between 0 and 100 percent.");
  }
  if (!isNaN(people) && people !== Math.floor(people)) {
    problems.push("Please enter a whole number of people.");
  }
  return problems;
}

function foodKg(answers, num, usd) {
  let food = DIET_KG[answers.diet] || 0;
  food = food * (1 - (LOCAL_FOOD_SAVING[answers.local] || 0));
  food = food * (1 + (Math.min(num("wastePercent"), 100) / 100) * WASTE_EFFECT);
  food = food + usd("eatOutWeekly") * 52 * KG_PER_USD_EATING_OUT;
  food = food + (DAIRY_KG[answers.dairy] || 0);
  return food;
}

function travelKg(answers, num) {
  let travel = 0;
  const occupants = Math.min(Math.max(num("carOccupancy"), 1), MAX_CAR_OCCUPANTS);
  if (KG_PER_KM[answers.mode] !== undefined) {
    const kmPerWeek = (answers.carKmWeekly === "" || answers.carKmWeekly === undefined)
      ? DEFAULT_KM_PER_WEEK
      : num("carKmWeekly");
    const sizeFactor = factorFor(CAR_SIZE_FACTOR, answers.carSize);
    travel += kmPerWeek * 52 * KG_PER_KM[answers.mode] * sizeFactor;
  }
  travel += num("trainHours") * 52 * KG_PER_HOUR_TRAIN;
  travel += num("busHours")   * 52 * KG_PER_HOUR_BUS;
  const flightFactor = factorFor(FLIGHT_CLASS_FACTOR, answers.flightClass);
  travel += num("flightsHome")   * KG_PER_FLIGHT_HOME_COUNTRY * flightFactor;
  travel += num("flightsAbroad") * KG_PER_FLIGHT_ABROAD * flightFactor;
  return travel / occupants;
}

function homeKg(answers, num) {
  const people = Math.max(num("people"), 1);
  const adults = Math.min(Math.max(num("adults"), 1), people);
  const children = people - adults;
  const myShare = 1 / (adults + 0.5 * children);

  let household = (HOUSE_KG[answers.house] || 0) +
                  EXTRA_KG_PER_BEDROOM_ABOVE_2 * (num("bedrooms") - 2);
  household = Math.max(household, MIN_HOUSEHOLD_KG);
  household = household * (answers.heating in HEATING_COOLING_FACTOR ? HEATING_COOLING_FACTOR[answers.heating] : 1);
  household = household * (answers.standby in STANDBY_FACTOR ? STANDBY_FACTOR[answers.standby] : 1);
  household = household * factorFor(INSULATION_FACTOR, answers.insulation);
  household = household * factorFor(GREEN_ENERGY_FACTOR, answers.greenEnergy);
  return household * myShare;
}

function goodsKg(answers, num, usd) {
  let goods = 0;
  for (const item in KG_PER_ITEM) {
    goods += num(item) * KG_PER_ITEM[item];
  }
  for (const spend in KG_PER_USD) {
    goods += usd(spend) * 12 * KG_PER_USD[spend];
  }
  return goods * factorFor(SECOND_HAND_FACTOR, answers.secondHand);
}

function calculateFootprint(answers, country) {
  function num(id) {
    const value = parseFloat(answers[id]);
    return isNaN(value) ? 0 : value;
  }
  function usd(id) {
    return num(id) / country.perUSD;
  }

  const food = foodKg(answers, num, usd);
  const travel = travelKg(answers, num);
  const home = homeKg(answers, num);
  const goods = goodsKg(answers, num, usd);

  function tonnes(kilograms) {
    return Math.round(kilograms / 10) / 100;
  }
  return {
    "Food": tonnes(food),
    "Travel": tonnes(travel),
    "Home": tonnes(home),
    "Goods & services": tonnes(goods)
  };
}

function describeDifference(yourTotal, average, placeName) {
  const percent = Math.round((yourTotal / average - 1) * 100);
  const direction = percent >= 0 ? "above" : "below";
  return Math.abs(percent) + "% " + direction + " the " + placeName + " average (" + average + " t)";
}

function biggestSourceTip(parts) {
  let biggest = "Food";
  for (const group in parts) {
    if (parts[group] > parts[biggest]) {
      biggest = group;
    }
  }
  return "Your biggest source is " + biggest + " (" + parts[biggest] + " t). That is the best place to start cutting.";
}

function showResults(parts, country) {
  const yourTotal = Math.round(Object.values(parts).reduce(function (a, b) { return a + b; }, 0) * 100) / 100;
  const continentAverage = CONTINENT_AVERAGES[country.continent];

  document.getElementById("total").textContent = yourTotal.toFixed(1);
  document.getElementById("comparison").textContent =
    "You are " + describeDifference(yourTotal, country.average, country.name) + ", " +
    describeDifference(yourTotal, continentAverage, country.continent) + ", and " +
    describeDifference(yourTotal, WORLD_AVERAGE, "world") + ".";

  const tip = document.getElementById("tip");
  tip.textContent = biggestSourceTip(parts);
  tip.hidden = false;


  resultsSection.hidden = false;
  drawBarChart(yourTotal, country, continentAverage);
  drawDoughnutChart(parts);

  document.getElementById("barChart").setAttribute("aria-label",
    "Bar chart in tonnes of CO2e per person per year. You: " + yourTotal + ". " +
    country.name + ": " + country.average + ". " +
    country.continent + ": " + continentAverage + ". World: " + WORLD_AVERAGE + ".");
  document.getElementById("doughnutChart").setAttribute("aria-label",
    "Doughnut chart of your emissions in tonnes. " +
    Object.keys(parts).map(function (name) { return name + ": " + parts[name]; }).join(". ") + ".");

  resultsSection.scrollIntoView({ behavior: "smooth" });
  resultsSection.focus({ preventScroll: true });
}

Chart.defaults.color = "#eaf3ee";
Chart.defaults.borderColor = "rgba(234,243,238,0.15)";

function drawBarChart(yourTotal, country, continentAverage) {
  if (barChart) { barChart.destroy(); }
  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: ["You", country.name, country.continent, "World"],
      datasets: [{
        data: [yourTotal, country.average, continentAverage, WORLD_AVERAGE],
        backgroundColor: ["#5fd09b", "#6bb6d9", "#e6b85c", "#c4d1ca"]
      }]
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: { display: true, text: "Tonnes CO2e per person per year" }
      },
      scales: { y: { beginAtZero: true } }
    }
  });
}

function drawDoughnutChart(parts) {
  if (doughnutChart) { doughnutChart.destroy(); }
  doughnutChart = new Chart(document.getElementById("doughnutChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(parts),
      datasets: [{
        data: Object.values(parts),
        backgroundColor: ["#5fd09b", "#6bb6d9", "#e6b85c", "#b59ae0"],
        borderColor: "#0d2419"
      }]
    },
    options: {
      maintainAspectRatio: false,
      plugins: { title: { display: true, text: "Where your emissions come from (tonnes)" } }
    }
  });
}

countrySelect.addEventListener("change", function () {
  resultsSection.hidden = true;
  const country = findCountry(countrySelect.value);
  if (country) {
    showQuestions(country);
  } else {
    questionsForm.hidden = true;
  }
});

questionsForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const country = findCountry(countrySelect.value);
  const answers = Object.fromEntries(new FormData(questionsForm));

  const errorBox = document.getElementById("formErrors");
  const problems = validateAnswers(answers);
  if (problems.length > 0) {
    errorBox.innerHTML = "<strong>Please check your answers:</strong><ul><li>" +
                         problems.join("</li><li>") + "</li></ul>";
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  errorBox.hidden = true;
  showResults(calculateFootprint(answers, country), country);
});