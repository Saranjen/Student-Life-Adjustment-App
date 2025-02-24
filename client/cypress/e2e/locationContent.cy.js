describe('PAC Page Tests', () => {
  it('can view PAC page', () => {
    cy.visit('/PAC');
    cy.contains('Physical Activities Complex');
    cy.contains('PAC');
  });
});

describe('MC Page Tests', () => {
  it('can view MC page', () => {
    cy.visit('/MC');
    cy.contains('Mathematics and Computer');
    cy.contains('MC');
  });
});

describe('SCH Page Tests', () => {
  it('can view SCH page', () => {
    cy.visit('/SCH');
    cy.contains('South Campus Hall');
    cy.contains('SCH');
  });
});

describe('HH Page Tests', () => {
  it('can view HH page', () => {
    cy.visit('/HH');
    cy.contains('Hagey Hall');
    cy.contains('HH');
  });
});
