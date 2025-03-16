//Cypress E2E Test for the PAC Marker
describe('PAC Page Tests', () => {
  it('can find and view PAC page using the filter', () => {
    cy.visit('/');

    cy.get('.leaflet-marker-icon').should('be.visible');

    cy.get('input[placeholder="Enter building name or acronym..."]')
      .clear()
      .type('PAC');

    cy.get('.leaflet-marker-icon').should('have.length', 1);

    cy.get('.leaflet-marker-icon').click();

    cy.url().should('include', '/PAC');

    cy.contains('Physical Activities Complex', {timeout: 10000});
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
describe('BMH Page Tests', () => {
  it('can view BMH page', () => {
    cy.visit('/');
    cy.wait(5000);
    cy.get('.leaflet-marker-icon').first().click();

    cy.url().should('include', '/BMH');

    cy.contains('B.C. Matthews Hall');
    cy.contains('Parking');
    cy.contains('1st Floor');
  });
});
