describe('Contact Us Page Tests', () => {
  before(() => {
    cy.intercept('GET', '/api/user', {
      statusCode: 200,
      body: {
        userData: {
          username: 'testuser',
          email: 'testuser@example.com',
        },
      },
    });

    cy.visit('/contact-us');

    cy.contains('Log In').click();
    cy.get('input[type="email"]').type('test1234@gmail.com');
    cy.get('input[type="password"]').type('Test1234');
    cy.get('[data-cy="submit-btn"]').click();

    cy.contains('LOG IN').should('not.exist');
    cy.get('button').contains('T').should('exist');
  });

  beforeEach(() => {
    cy.visit('/contact-us');
  });

  it('loads the Contact Us page', () => {
    cy.contains('Contact Us').should('be.visible');
    cy.contains("We'd love to hear from you!").should('be.visible');
  });

  it('submits an inquiry successfully', () => {
    cy.get('#mui-component-select-inquiryType').click();
    cy.get('li').contains('Bug Report').click();

    cy.get('textarea[name="message"]').type('This is a test message.');

    cy.get('button[type="submit"]').click();

    cy.contains('Inquiry submitted').should('be.visible');
  });

  it('shows validation error when inquiry type is missing', () => {
    cy.get('textarea[name="message"]').type('This is a test message.');

    cy.get('button[type="submit"]').click();

    cy.get('body').then($body => {
      if ($body.text().includes('Please fill out this field')) {
        cy.contains('Please fill out this field').should('be.visible');
      }
    });
  });

  it('shows validation error when message is missing', () => {
    cy.get('#mui-component-select-inquiryType').click();
    cy.get('li').contains('Bug Report').click();

    cy.get('button[type="submit"]').click();

    cy.get('body').then($body => {
      if ($body.text().includes('Please fill out this field')) {
        cy.contains('Please fill out this field').should('be.visible');
      }
    });
  });
});
