import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FilterSelect } from './FilterSelect';

describe('FilterSelect', () => {
  // The "no filter" label must read well for every filter name, plural or not.
  it.each(['Status', 'Species', 'Gender', 'Type', 'Dimension', 'Season'])(
    'offers "Any %s" when nothing is selected',
    label => {
      render(<FilterSelect label={label} value="" options={['A', 'B']} onChange={() => {}} />);

      expect(screen.getByRole('combobox', { name: label })).toHaveTextContent(`Any ${label}`);
    },
  );

  it('shows the selected option instead', () => {
    render(
      <FilterSelect label="Status" value="Alive" options={['Alive', 'Dead']} onChange={() => {}} />,
    );

    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('Alive');
  });
});
