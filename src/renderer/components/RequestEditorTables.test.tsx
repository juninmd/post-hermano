import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RequestEditor } from './RequestEditor';
import { requestStore } from '../stores/RequestStore';
import { runInAction, configure } from 'mobx';

configure({ enforceActions: 'never' });

describe('RequestEditor table headers and placeholders', () => {
  beforeEach(() => {
    runInAction(() => {
      requestStore.method = 'GET';
      requestStore.url = '';
      requestStore.headers = [{ key: '', value: '' }];
      requestStore.queryParams = [{ key: '', value: '' }];
      requestStore.body = '';
      requestStore.auth = { type: 'none' };
      requestStore.loading = false;
      requestStore.bodyType = 'text';
      requestStore.bodyFormData = [{ key: '', value: '', type: 'text' }];
      requestStore.bodyUrlEncoded = [{ key: '', value: '' }];
    });
  });

  it('does not show a stray Type column in the Params table', () => {
    render(<RequestEditor />);
    expect(screen.queryByText('Type')).not.toBeInTheDocument();
    expect(screen.getByText('Key')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
  });

  it('shows the Type column in the form-data table', () => {
    render(<RequestEditor />);
    fireEvent.click(screen.getByText('Body'));
    fireEvent.click(screen.getByLabelText(/Form Data/));
    expect(screen.getByText('Type')).toBeInTheDocument();
  });

  it('shows a supported pm.expect example in the Tests placeholder', () => {
    render(<RequestEditor />);
    fireEvent.click(screen.getByText('Tests'));
    const textarea = screen.getByPlaceholderText(/Write your tests here/);
    expect(textarea).toHaveAttribute('placeholder', expect.stringContaining('pm.expect(pm.response.code).to.equal(200)'));
    expect(textarea.getAttribute('placeholder')).not.toContain('pm.response.to');
  });
});
