const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

function fakeElement() {
  return {
    hidden: false, textContent: "", innerHTML: "",
    add() {}, addEventListener() {}, setAttribute() {}, scrollIntoView() {}, focus() {}
  };
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadCalculator() {
  const context = vm.createContext({
    document: { getElementById: fakeElement },
    Option: function () {},
    FormData: function () {},
    Chart: { defaults: {} }
  });

  ["data.js", "app.js"].forEach(function (file) {
    const code = fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8");
    vm.runInContext(code, context);
  });

  const calculate = vm.runInContext("calculateFootprint", context);
  const validate  = vm.runInContext("validateAnswers", context);
  const questions = vm.runInContext("buildQuestions", context);

  return {
    calculateFootprint: function (answers, country) { return plain(calculate(answers, country)); },
    validateAnswers:    function (answers) { return plain(validate(answers)); },
    buildQuestions:     function (country) { return plain(questions(country)); },
    COUNTRIES:          plain(vm.runInContext("COUNTRIES", context))
  };
}

module.exports = { loadCalculator };