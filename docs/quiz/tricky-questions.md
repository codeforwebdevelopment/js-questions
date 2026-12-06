---
title: Predict the Output Quizzes
---

<script setup>
const quizzes = [
  {
    question: '1. What will this var loop with setTimeout log?',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(function () {
    console.log(i);
  }, 10);
}`,
    options: [
      '0, 1, 2',
      '3, 3, 3',
      'undefined, undefined, undefined',
      'ReferenceError',
    ],
    answer: 1,
    explanation:
      'Because var is function-scoped (not block-scoped), all three callbacks share the same i. By the time the timers fire, the loop has finished and i is 3. Using let i = 0 fixes this by creating a fresh binding per iteration.',
  },
  {
    question: '2. What happens with hoisting inside a nested closure?',
    code: `var b = 1;
function outer() {
  var b = 2;
  function inner() {
    b++;
    var b = 3;
    console.log(b);
  }
  inner();
}
outer();`,
    options: ['1', '2', '3', 'NaN'],
    answer: 2,
    explanation:
      'Inside inner(), var b is hoisted to the top of inner as undefined. b++ turns it into NaN, and then b = 3 overwrites it to 3, which is logged.',
  },
  {
    question: '3. What does foo(5) return due to Automatic Semicolon Insertion (ASI)?',
    code: `function foo(item) {
  return
    [item];
}
console.log(foo(5));`,
    options: ['[5]', '5', 'undefined', 'SyntaxError'],
    answer: 2,
    explanation:
      'JavaScript inserts an automatic semicolon right after return when followed by a newline, so the function returns undefined and [item] is never reached.',
  },
  {
    question: '4. What happens to shape.perimeter() when using an arrow function?',
    code: `const shape = {
  radius: 10,
  diameter() {
    return this.radius * 2;
  },
  perimeter: () => 2 * Math.PI * this.radius,
};

console.log(shape.diameter());
console.log(shape.perimeter());`,
    options: [
      '20 and 62.83...',
      '20 and NaN',
      'NaN and NaN',
      '20 and TypeError',
    ],
    answer: 1,
    explanation:
      'Regular method diameter() binds this to shape (returning 20). Arrow function perimeter inherits this from the outer global scope where this.radius is undefined, so 2 * Math.PI * undefined evaluates to NaN.',
  },
  {
    question: '5. What is logged when mutating a shared array reference?',
    code: `let a = [1, 2, 3, 4];
const b = a;
b[1] = 200;
console.log(a);
console.log(b);`,
    options: [
      '[1, 2, 3, 4] and [1, 200, 3, 4]',
      '[1, 200, 3, 4] and [1, 200, 3, 4]',
      'TypeError: Assignment to constant variable',
      '[1, 2, 3, 4] and [1, 2, 3, 4]',
    ],
    answer: 1,
    explanation:
      'Arrays are passed by reference. const b = a prevents reassigning b, not mutating the array it points to. Both a and b reference the exact same array in memory.',
  },
  {
    question: '6. What happens when person is set to null?',
    code: `let person = { name: 'Lydia' };
const members = [person];
person = null;
console.log(members);`,
    options: [
      '[null]',
      '[{ name: "Lydia" }]',
      '[]',
      '[undefined]',
    ],
    answer: 1,
    explanation:
      'members[0] holds its own reference to the object { name: "Lydia" }. Setting the variable person = null only changes where person points — it does not modify the object or the reference stored inside members.',
  },
  {
    question: '7. What does delete do on an inherited prototype property?',
    code: `const employee = { company: 'xyz' };
const emp1 = Object.create(employee);
delete emp1.company;
console.log(emp1.company);`,
    options: ['undefined', 'xyz', 'null', 'ReferenceError'],
    answer: 1,
    explanation:
      'delete only removes own properties directly on emp1. Because company lives on emp1 prototype (employee), delete emp1.company does nothing and emp1.company still resolves to "xyz".',
  },
  {
    question: '8. What happens when calling a static class method on an instance?',
    code: `class Chameleon {
  static colorChange(newColor) {
    this.newColor = newColor;
    return this.newColor;
  }
  constructor({ newColor = 'green' } = {}) {
    this.newColor = newColor;
  }
}

const freddie = new Chameleon({ newColor: 'purple' });
console.log(freddie.colorChange('orange'));`,
    options: [
      'orange',
      'purple',
      'green',
      'TypeError: freddie.colorChange is not a function',
    ],
    answer: 3,
    explanation:
      'Static methods belong to the class constructor (Chameleon.colorChange), not to instances created with new. Calling freddie.colorChange() throws a TypeError.',
  },
]
</script>

# Predict the Output: Tricky JS Interview Quizzes

Inspired by your curated [tricky-questions.js](/topics/questions/tricky-questions) and [closure.js](/topics/concepts/closure) files! Pick your answer first, check the explanation, and click **▶ Run & Experiment Live** to verify it in the playground.

<QuizCard
  v-for="(q, idx) in quizzes"
  :key="idx"
  :question="q.question"
  :code="q.code"
  :options="q.options"
  :answer="q.answer"
  :explanation="q.explanation"
/>
