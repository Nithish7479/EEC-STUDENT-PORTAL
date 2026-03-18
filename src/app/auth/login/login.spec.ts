import { Auth } from '../auth';
import { Signup } from '../signup/signup';
import { NgForm } from '@angular/forms';

// Simple mock form type
type MockForm = {
  value: any;
  reset: () => void;
};

function runTests() {
  const authService = new Auth();
  const signup = new Signup(authService);

  console.log('Test: Signup class should be created');
  console.log(signup ? '✅ Passed' : '❌ Failed');

  // Stub alert so we can see its output in console
  window.alert = (msg: string) => console.log(`Alert called: ${msg}`);

  const mismatchForm: MockForm = {
    value: {
      firstName: 'John',
      lastName: 'Doe',
      contactNumber: '1234567890',
      email: 'john@example.com',
      password: 'password123',
      confirmPassword: 'differentPassword'
    },
    reset: () => {}
  };

  console.log('Test: Password mismatch should alert');
  signup.onSignup(mismatchForm as NgForm);

  const successForm: MockForm = {
    value: {
      firstName: 'Jane',
      lastName: 'Doe',
      contactNumber: '9876543210',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    },
    reset: () => console.log('Form reset called')
  };

  console.log('Test: Successful signup should store user');
  signup.onSignup(successForm as NgForm);

  const storedUser = localStorage.getItem('users');
  console.log(storedUser ? '✅ User stored' : '❌ User not stored');
}

runTests();