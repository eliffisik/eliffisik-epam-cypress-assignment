import { createCustomer, expectText, field, openProduct, productCards, signIn, visit } from '../support/toolshop';

function collectCatalogProducts(products = []) {
  cy.get(productCards).should('not.be.empty').each(($card) => {
    products.push({
      name: $card.find('[data-test="product-name"]').text().trim(),
      url: $card.attr('href'),
    });
  });

  return cy.get('body').then(($body) => {
    const $next = $body.find('[data-test="pagination-next"]');
    if (!$next.length || $next.parent().hasClass('disabled') || $next.is(':disabled')) {
      return products;
    }

    cy.wrap($next).click();
    cy.wait('@catalogProducts').its('response.statusCode').should('eq', 200);
    return collectCatalogProducts(products);
  });
}

function fillIfEmpty(name, value) {
  field(name).then(($input) => {
    if (!$input.val()) cy.wrap($input).type(value);
  });
}

describe('Module 2 Toolshop scenarios', () => {
  let customer;

  before(() => {
    createCustomer().then((account) => { customer = account; });
  });

  it('M2-04 adds Combination Pliers to favorites', () => {
    const name = 'Combination Pliers';
    signIn(customer);
    openProduct(name);

    field('add-to-favorites').click();
    cy.get('.toast-success').should('be.visible');

    visit('/account/favorites');
    cy.contains('[data-test^="favorite-"] [data-test="product-name"]', name)
      .should('be.visible')
      .and(($product) => expect($product.text().trim()).to.equal(name));
  });

  it('M2-05 saves a change to the profile city', () => {
    signIn(customer);
    visit('/account/profile');
    field('city').should('have.value', 'New York').clear().type('Boston');

    field('update-profile-submit').click();
    cy.get('form:has([data-test="update-profile-submit"]) .alert-success').should('be.visible');

    cy.reload();
    field('city').should('have.value', 'Boston');

    field('city').clear().type('New York');
    field('update-profile-submit').click();
    cy.get('form:has([data-test="update-profile-submit"]) .alert-success').should('be.visible');
  });

  it('M2-07 filters products by the Pliers subcategory', () => {
    visit('/');
    cy.intercept({ pathname: '/products' }).as('catalogProducts');
    cy.contains('[data-test="filters"] label', /^\s*Pliers\s*$/)
      .find('input[name="category_id"]')
      .check()
      .should('be.checked');
    cy.wait('@catalogProducts').its('response.statusCode').should('eq', 200);
    field('filter_completed').should('exist');

    collectCatalogProducts().then((products) => {
      expect(products.map(({ name }) => name)).to.include('Bolt Cutters');

      cy.wrap(products, { log: false }).each(({ name, url }) => {
        visit(url);
        expectText('product-name', name);
        cy.get('[aria-label="category"]').should(($category) => {
          expect($category.text().trim(), 'category for ' + name).to.equal('Pliers');
        });
      });
    });
  });

  it('M2-08 confirms a bank transfer payment', () => {
    signIn(customer);
    openProduct('Slip Joint Pliers');
    field('add-to-cart').click();
    expectText('cart-quantity', '1');

    visit('/checkout');
    expectText('product-title', 'Slip Joint Pliers');
    field('proceed-1').click();
    field('proceed-2').click();

    field('postal_code').should('have.value', '10001');
    field('country').find('option:selected').should('contain.text', 'United States');
    fillIfEmpty('house_number', '10');
    cy.get('[data-test="postcode-lookup-loading"]').should('not.exist');
    fillIfEmpty('street', 'Main Street');
    fillIfEmpty('city', 'New York');
    fillIfEmpty('state', 'New York');
    field('proceed-3').should('be.enabled').click();

    field('payment-method').select('bank-transfer');
    field('bank_name').type('Example Bank');
    field('account_name').type('Alex Morgan');
    field('account_number').type('1234567890');
    field('finish').should('be.enabled').click();

    field('payment-success-message').should('be.visible').and('contain.text', 'Payment was successful');
  });
});
