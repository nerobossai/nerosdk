// This file contains tests for various functions in the main application
import { add, subtract } from './math.js';

// Test suite for addition function
function testAddition() {
  const result1 = add(2, 3);
  if (result1 !== 5) {
    console.error('Test failed: add(2, 3) should be 5');
  }

  const result2 = add(-1, -4);
  if (result2 !== -5) {
    console.error('Test failed: add(-1, -4) should be -5');
  }
}

// Test suite for subtraction function
function testSubtraction() {
  const result1 = subtract(7, 3);
  if (result1 !== 4) {
    console.error('Test failed: subtract(7, 3) should be 4');
  }

  const result2 = subtract(-5, -8);
  if (result2 !== 3) {
    console.error('Test failed: subtract(-5, -8) should be 3');
  }
}

// Run all tests
function runTests() {
  testAddition();
  testSubtraction();
}

runTests();