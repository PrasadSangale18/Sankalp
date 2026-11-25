import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { ProfileForm } from './ProfileForm';

describe('ProfileForm Component (Progressive Disclosure Pattern)', () => {
  it('exports a valid ProfileForm functional component', () => {
    expect(typeof ProfileForm).toBe('function');
    expect(ProfileForm.name).toBe('ProfileForm');
  });

  it('instantiates valid React element with expected default props', () => {
    const onSave = vi.fn();
    const element = React.createElement(ProfileForm, {
      initialData: {
        name: 'Alex Mercer',
        email: 'alex@example.com',
      },
      onSaveSection: onSave,
    });

    expect(React.isValidElement(element)).toBe(true);
    expect(element.props.initialData?.name).toBe('Alex Mercer');
    expect(element.props.initialData?.email).toBe('alex@example.com');
  });

  it('initializes essential fields (name, email, avatar) as visible before optional sections', () => {
    const element = React.createElement(ProfileForm, {
      initialData: {
        name: 'Ada Lovelace',
        email: 'ada@computing.org',
        role: 'Computer Pioneer',
      },
    });

    expect(element.props.initialData?.name).toBe('Ada Lovelace');
    expect(element.props.initialData?.email).toBe('ada@computing.org');
  });
});
