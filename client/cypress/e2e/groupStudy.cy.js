describe('Group Study Page Tests', () => {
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

    cy.visit('/group-study');

    cy.contains('Log In').click();
    cy.get('input[type="email"]').type('test1234@gmail.com');
    cy.get('input[type="password"]').type('Test1234');
    cy.get('[data-cy="submit-btn"]').click();

    cy.contains('LOG IN').should('not.exist');
    cy.get('button').contains('T').should('exist');
  });

  beforeEach(() => {
    cy.visit('/group-study');
  });

  const resetFilters = () => {
    cy.get('[data-testid="filter-input"] input').clear();
    cy.get('[data-testid="group-type-filter"]').click();
    cy.get('li').contains(/^All$/).click();
    cy.get('[data-testid="only-available-toggle"]').then($btn => {
      if ($btn.hasClass('Mui-selected')) {
        cy.wrap($btn).click(); // toggle off
      }
    });
  };

  it('loads the Group Study page', () => {
    cy.contains('Create or Join a Study Session').should('be.visible');
    cy.get('button').contains('Create New Study Group').should('be.visible');
    cy.get('button').contains('My Joined Study Groups').should('be.visible');
  });

  it('filters study groups by text input (subject/title/building)', () => {
    resetFilters();
    cy.get('[data-testid="filter-input"]').type('test');
    cy.get('[data-testid="study-group-card"]').each($card => {
      cy.wrap($card)
        .invoke('text')
        .then(text => {
          expect(text.toLowerCase()).to.include('test');
        });
    });
    cy.get('[data-testid="filter-input"]').clear();
  });

  it('filters by group type', () => {
    resetFilters();
    cy.get('[data-testid="group-type-filter"]').click();
    cy.get('li').contains('Quiet').click();

    cy.get('[data-testid="study-group-card"]').each($card => {
      cy.wrap($card).contains('Group Type: Quiet');
    });

    // reset to All
    cy.get('[data-testid="group-type-filter"]').click();
    cy.get('li').contains(/^All$/).click();
  });

  it('filters by availability (Only Available toggle)', () => {
    resetFilters();
    cy.get('[data-testid="only-available-toggle"]').click();

    cy.get('[data-testid="study-group-card"]').each($card => {
      cy.wrap($card)
        .contains(/members/i)
        .invoke('text')
        .then(text => {
          const [current, max] = text.match(/\d+/g).map(Number);
          expect(current).to.be.lessThan(max);
        });
    });

    cy.get('[data-testid="only-available-toggle"]').click(); // toggle off
  });

  it('filters by date using date picker', () => {
    resetFilters();
    const today = new Date();
    const formattedDisplayDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(today); // e.g., "Apr 5, 2025"

    cy.get('[data-testid="date-filter"] input')
      .clear()
      .type(
        `${(today.getMonth() + 1).toString().padStart(2, '0')}/${today
          .getDate()
          .toString()
          .padStart(2, '0')}/${today.getFullYear()}`,
        {force: true},
      );

    cy.get('[data-testid="study-group-card"]').each($card => {
      cy.wrap($card).should('contain.text', formattedDisplayDate);
    });

    cy.get('[data-testid="date-filter"]').clear();
  });

  it('navigates to My Joined Study Groups', () => {
    cy.contains('My Joined Study Groups').click();
    cy.url().should('include', '/my-joined-groups');
    cy.contains('My Joined Study Groups').should('be.visible');
  });

  it('navigates from Joined to Created Groups', () => {
    cy.visit('/my-joined-groups');
    cy.contains('My Created Study Groups').click();
    cy.url().should('include', '/my-created-groups');
    cy.contains('My Created Study Groups').should('be.visible');
  });

  it('navigates from Created Groups to Group Study', () => {
    cy.visit('/my-created-groups');
    cy.contains('Group Study').click();
    cy.url().should('include', '/group-study');
    cy.contains('Create or Join a Study Session').should('be.visible');
  });
});
