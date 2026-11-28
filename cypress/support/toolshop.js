export const productCards = 'a[data-test^="product-"]';
const apiUrl = 'https://api.practicesoftwaretesting.com';

export function field(name) {
  return cy.get('[data-test="' + name + '"]');
}

export function createCustomer() {
  const id = crypto.randomUUID();
  const customer = {
    email: 'cypress-toolshop-' + id + '@example.com',
    password: 'Toolshop!7-' + id.slice(0, 8),
  };

  return cy.request({
    method: 'POST',
    url: apiUrl + '/users/register',
    log: false,
    body: {
      ...customer,
      first_name: 'Alex',
      last_name: 'Morgan',
      phone: '2025550142',
      dob: '1990-01-01',
      address: {
        street: 'Main Street',
        house_number: '10',
        postal_code: '10001',
        city: 'New York',
        state: 'New York',
        country: 'US',
      },
    },
  }).then(({ status }) => {
    expect(status, 'demo customer registration').to.equal(201);
    return customer;
  });
}

export function visit(path) {
  return cy.visit(path, {
    onBeforeLoad(window) {
      window.localStorage.setItem('language', 'en');
    },
  });
}

export function expectText(name, value) {
  return field(name).should(($element) => {
    expect($element.text().trim()).to.equal(value);
  });
}

export function signIn({ email, password }) {
  visit('/auth/login');
  field('email').type(email);
  field('password').type(password, { log: false });
  field('login-submit').click();
  cy.location('pathname').should('match', /^\/account\/?$/);
}

export function openProduct(name) {
  visit('/');
  field('search-query').type(name);
  field('search-submit').click();
  field('search_completed').should('exist');
  cy.contains(productCards + ' [data-test="product-name"]', name).closest('a').click();
  expectText('product-name', name);
}
