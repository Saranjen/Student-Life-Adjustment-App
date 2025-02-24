//Cypress E2E Test for the Last Marker (PAC)
describe('PAC Page Tests', () => {
  it('can view PAC page', () => {
    cy.visit('/');

    cy.wait(5000);
    cy.get('.leaflet-marker-icon').last().click();

    cy.url().should('include', '/PAC');

    cy.contains('Physical Activities Complex');
    cy.contains('PAC');
    cy.contains('Fitness centre');
    cy.contains('Floor 1');
  });
});

describe('MC Page Tests', () => {
  it('can view MC page', () => {
    cy.visit('/MC');
    cy.contains('Mathematics and Computer');
    cy.contains('MC');
    cy.contains('Lecture Halls');
    cy.contains('Floor 1');
  });
});

describe('SCH Page Tests', () => {
  it('can view SCH page', () => {
    cy.visit('/SCH');
    cy.contains('South Campus Hall');
    cy.contains('SCH');
    cy.contains('Food');
    cy.contains('Penthouse');
  });
});

//Cypress E2E Test for the First Marker (PAC)
describe('HH Page Tests', () => {
  it('can view HH page', () => {
    cy.visit('/');
    cy.wait(5000);
    cy.get('.leaflet-marker-icon').first().click();

    cy.url().should('include', '/HH');

    cy.contains('Hagey Hall');
    cy.contains('Lecture Halls');
    cy.contains('Floor 1');
  });
});
