const test = require("node:test");
const assert = require("node:assert/strict");
const { loadCalculator } = require("./helper");

const app = loadCalculator();
const uk = app.COUNTRIES.find(function (c) { return c.name === "United Kingdom"; });
const us = app.COUNTRIES.find(function (c) { return c.name === "United States"; });

function calc(answers, country) {
  return app.calculateFootprint(answers, country || uk);
}

test("food: vegan diet is 1 tonne", function () {
  assert.equal(calc({ diet: "vegan" }).Food, 1);
});

test("food: buying local always saves 12 percent", function () {
  assert.equal(calc({ diet: "meat_daily", local: "always" }).Food, 2.38);
});

test("food: 50 percent waste adds a quarter", function () {
  assert.equal(calc({ diet: "vegan", wastePercent: "50" }).Food, 1.25);
});

test("food: eating out is converted from pounds to dollars", function () {
  assert.equal(calc({ diet: "vegan", eatOutWeekly: "78" }).Food, 4.12);
});

test("travel: petrol car with no distance assumes 200 km a week", function () {
  assert.equal(calc({ mode: "car_petrol" }).Travel, 1.77);
});

test("travel: an electric car is cleaner than a petrol car", function () {
  assert.ok(calc({ mode: "car_electric" }).Travel < calc({ mode: "car_petrol" }).Travel);
});

test("travel: train hours are counted even when the main mode is train", function () {
  assert.equal(calc({ mode: "train", trainHours: "5" }).Travel, 0.55);
});

test("travel: bus hours are counted", function () {
  assert.equal(calc({ mode: "walk_cycle", busHours: "2" }).Travel, 0.42);
});

test("travel: flights add up (2 home + 1 abroad)", function () {
  assert.equal(calc({ mode: "walk_cycle", flightsHome: "2", flightsAbroad: "1" }).Travel, 2.4);
});

test("home: 2 adults and 1 child share a semi-detached house with gas heating", function () {
  const answers = { house: "semi", bedrooms: "3", people: "3", adults: "2", heating: "gas" };
  assert.equal(calc(answers).Home, 1.56);
});

test("home: one adult in a one-bedroom flat gets the whole household", function () {
  assert.equal(calc({ house: "apartment", bedrooms: "1", people: "1", adults: "1" }).Home, 1.9);
});

test("home: a heat pump cuts the home figure to 40 percent", function () {
  const answers = { house: "apartment", bedrooms: "2", people: "1", adults: "1", heating: "heat_pump" };
  assert.equal(calc(answers).Home, 0.88);
});

test("home: always switching off standby saves 8 percent", function () {
  const answers = { house: "apartment", bedrooms: "2", people: "1", adults: "1", standby: "always" };
  assert.equal(calc(answers).Home, 2.02);
});

test("home: there is a minimum of half a tonne", function () {
  assert.equal(calc({ bedrooms: "1", people: "1", adults: "1" }).Home, 0.5);
});

test("goods: two TVs and one phone", function () {
  assert.equal(calc({ tv: "2", phone: "1" })["Goods & services"], 0.77);
});

test("goods: monthly spending is converted to dollars and multiplied by 12", function () {
  assert.equal(calc({ clothes: "78" })["Goods & services"], 0.6);
});

test("goods: the same spending in dollars gives the same answer", function () {
  assert.equal(
    calc({ clothes: "100" }, us)["Goods & services"],
    calc({ clothes: "78" }, uk)["Goods & services"]
  );
});

test("skipped questions add nothing except the home minimum", function () {
  const result = calc({});
  assert.equal(result.Food, 0);
  assert.equal(result.Travel, 0);
  assert.equal(result["Goods & services"], 0);
  assert.equal(result.Home, 0.5);
});

test("validate: 2 adults in a home of 3 is fine", function () {
  assert.deepEqual(app.validateAnswers({ people: "3", adults: "2" }), []);
});

test("validate: more adults than people is rejected", function () {
  const problems = app.validateAnswers({ people: "2", adults: "3" });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /adults cannot be more than/);
});

test("validate: waste above 100 percent is rejected", function () {
  const problems = app.validateAnswers({ wastePercent: "150" });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /between 0 and 100/);
});

test("validate: half a person is rejected", function () {
  const problems = app.validateAnswers({ people: "2.5", adults: "2" });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /whole number/);
});

test("advanced: a lot of dairy adds 0.8 tonnes", function () {
  assert.equal(calc({ diet: "vegetarian", dairy: "lots" }).Food, 2.2);
});

test("advanced: a large car uses 30 percent more, a small car 15 percent less", function () {
  assert.equal(calc({ mode: "car_petrol", carSize: "large" }).Travel, 2.3);
  assert.equal(calc({ mode: "car_petrol", carSize: "small" }).Travel, 1.5);
});

test("advanced: sharing the car splits its emissions", function () {
  assert.equal(calc({ mode: "car_petrol", carOccupancy: "2" }).Travel, 0.88);
  assert.equal(calc({ mode: "car_petrol", carOccupancy: "4" }).Travel, 0.44);
});

test("advanced: people in the car do not change train, bus or flights", function () {
  assert.equal(calc({ mode: "train", trainHours: "5", carOccupancy: "4" }).Travel, 0.55);
  assert.equal(calc({ mode: "walk_cycle", busHours: "2", carOccupancy: "4" }).Travel, 0.42);
  assert.equal(calc({ mode: "walk_cycle", flightsHome: "2", carOccupancy: "4" }).Travel, 0.8);
});

test("advanced: business class flights count 2.9 times as much", function () {
  assert.equal(calc({ mode: "walk_cycle", flightsHome: "2", flightsAbroad: "1", flightClass: "business" }).Travel, 6.96);
});

test("advanced: insulation changes the home figure", function () {
  const flat = { house: "apartment", bedrooms: "2", people: "1", adults: "1" };
  assert.equal(calc(Object.assign({ insulation: "poor" }, flat)).Home, 2.53);
  assert.equal(calc(Object.assign({ insulation: "good" }, flat)).Home, 1.87);
});

test("advanced: renewable electricity lowers the home figure", function () {
  const flat = { house: "apartment", bedrooms: "2", people: "1", adults: "1" };
  assert.equal(calc(Object.assign({ greenEnergy: "all" }, flat)).Home, 1.76);
  assert.equal(calc(Object.assign({ greenEnergy: "some" }, flat)).Home, 1.98);
});

test("advanced: buying second-hand lowers the goods figure", function () {
  assert.equal(calc({ tv: "2", phone: "1", secondHand: "some" })["Goods & services"], 0.69);
});

test("questions: every answer the calculation reads is actually asked", function () {
  const askedIds = [];
  app.buildQuestions(uk).forEach(function (section) {
    section.questions.forEach(function (question) { askedIds.push(question.id); });
  });

  const readByTheCalculation = [
    "diet", "eatOutWeekly", "wastePercent", "local", "dairy",
    "mode", "carKmWeekly", "carSize", "carOccupancy", "trainHours", "busHours", "flightsHome", "flightsAbroad", "flightClass",
    "house", "bedrooms", "people", "adults", "heating", "insulation", "greenEnergy", "standby",
    "tv", "largeAppliance", "phone", "gadget", "clothes", "pets", "health", "mobileContract", "hobbies", "secondHand"
  ];
  readByTheCalculation.forEach(function (id) {
    assert.ok(askedIds.includes(id), 'no question has the id "' + id + '"');
  });
});