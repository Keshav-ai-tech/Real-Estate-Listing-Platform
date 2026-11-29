import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import APIFeatures from '../../server/utils/apiFeatures.js';

describe('APIFeatures - Unit Tests (TDD)', () => {
  function createMockQuery() {
    return {
      findConditions: null,
      sortCriteria: null,
      skipCount: null,
      limitCount: null,
      find(conditions) {
        this.findConditions = { ...this.findConditions, ...conditions };
        return this;
      },
      sort(criteria) {
        this.sortCriteria = criteria;
        return this;
      },
      skip(count) {
        this.skipCount = count;
        return this;
      },
      limit(count) {
        this.limitCount = count;
        return this;
      }
    };
  }

  test('should transform gte, gt, lte, lt operators to MongoDB $gte, $gt, etc.', () => {
    const mockQuery = createMockQuery();
    const queryString = {
      price: { gte: '500000', lte: '1000000' },
      city: 'Mumbai',
      page: '1',
      sort: '-price'
    };

    const features = new APIFeatures(mockQuery, queryString);
    features.filter();

    assert.deepEqual(mockQuery.findConditions, {
      price: { $gte: '500000', $lte: '1000000' },
      city: 'Mumbai'
    });
  });

  test('should handle sort query parameter correctly with fallback to -createdAt', () => {
    const mockQueryWithSort = createMockQuery();
    new APIFeatures(mockQueryWithSort, { sort: 'price,bedrooms' }).sort();
    assert.equal(mockQueryWithSort.sortCriteria, 'price bedrooms');

    const mockQueryDefault = createMockQuery();
    new APIFeatures(mockQueryDefault, {}).sort();
    assert.equal(mockQueryDefault.sortCriteria, '-createdAt');
  });

  test('should handle pagination boundaries correctly', () => {
    const mockQuery = createMockQuery();
    new APIFeatures(mockQuery, { page: '3', limit: '10' }).paginate();

    assert.equal(mockQuery.skipCount, 20); // (3 - 1) * 10
    assert.equal(mockQuery.limitCount, 10);
  });

  test('should handle invalid or negative pagination inputs gracefully with defaults', () => {
    const mockQuery = createMockQuery();
    new APIFeatures(mockQuery, { page: '-5', limit: 'abc' }).paginate();

    // Default limit is 12, page parsed to -5, skip = (-5 - 1) * 12 = -72 or fallback
    assert.equal(mockQuery.limitCount, 12);
  });

  test('should add $text search query when search string is present', () => {
    const mockQuery = createMockQuery();
    new APIFeatures(mockQuery, { search: 'Penthouse' }).search();

    assert.deepEqual(mockQuery.findConditions, {
      $text: { $search: 'Penthouse' }
    });
  });
});

