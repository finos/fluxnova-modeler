/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

import { waitFor } from '@testing-library/react';

import { FormPlayground } from '../editor/FormEditor';

const schema = {
  id: 'form',
  type: 'default',
  components: [
    { id: 'name', type: 'textfield', key: 'name', label: 'Name' },
    { id: 'approved', type: 'checkbox', key: 'approved', label: 'Approved' },
    { id: 'attachment', type: 'filepicker', key: 'attachment', label: 'Attachment' },
    {
      id: 'items',
      type: 'dynamiclist',
      path: 'items',
      isRepeating: true,
      components: [
        { id: 'item', type: 'textfield', key: 'value', label: 'Value' }
      ]
    }
  ]
};

describe('form preview data', function() {
  let container, playground, editor, viewer;

  beforeEach(async function() {
    container = document.createElement('div');
    document.body.appendChild(container);

    playground = new FormPlayground({
      container,
      schema,
      data: { name: 'Initial', approved: false, items: [ { value: 'Initial item' } ] }
    });

    await new Promise(resolve => playground.once('formPlayground.rendered', resolve));

    editor = playground.getEditor();
    viewer = playground.getForm();

    await waitFor(() => {
      expect(viewer._getState().schema).to.exist;
      expect(viewer.get('formFieldInstanceRegistry').getAllKeyed()).to.have.length(4);
    });
  });

  afterEach(function() {
    playground.destroy();
    container.remove();
  });

  it('retains edited values and files when a field is added without changing input or schema', async function() {
    updateField(viewer, 'name', 'Edited');
    updateField(viewer, 'approved', true);

    const files = [ new File([ 'content' ], 'test.txt') ];
    viewer.get('fileRegistry').setFiles('files::test', files);
    updateField(viewer, 'attachment', 'files::test');

    addField(editor, 'age', 'number');

    await waitFor(() => {
      const output = JSON.parse(playground.getResultView().getValue());
      expect(output).to.include({ name: 'Edited', approved: true, attachment: 'files::test', age: null });
    });

    expect(viewer.get('fileRegistry').getFiles('files::test')).to.eql(files);
    expect(JSON.parse(playground.getDataEditor().getValue())).to.eql({
      name: 'Initial',
      approved: false,
      items: [ { value: 'Initial item' } ]
    });
    expect(JSON.stringify(playground.saveSchema())).not.to.contain('Edited');

    viewer.reset();

    expect(viewer._getState().data).to.include({ name: 'Initial', approved: false });
  });

  it('uses changed form input instead of stale preview data', async function() {
    updateField(viewer, 'name', 'Edited');

    playground.getDataEditor().setValue(JSON.stringify({ name: 'From input', approved: false }));

    await waitFor(() => {
      expect(viewer._getState().data.name).to.equal('From input');
    });

    addField(editor, 'age', 'number');

    await waitFor(() => {
      expect(JSON.parse(playground.getResultView().getValue())).to.include({ name: 'From input', age: null });
    });
  });

  it('prefers input changes made together with a schema change', async function() {
    updateField(viewer, 'name', 'Edited');

    playground.getDataEditor().setValue(JSON.stringify({ name: 'New input', approved: false }));
    addField(editor, 'age', 'number');

    await waitFor(() => {
      expect(JSON.parse(playground.getResultView().getValue())).to.include({ name: 'New input', age: null });
    });
  });

  it('retains preview values through undo and redo', async function() {
    updateField(viewer, 'name', 'Edited');
    addField(editor, 'age', 'number');

    await waitFor(() => {
      expect(JSON.parse(playground.getResultView().getValue())).to.include({ name: 'Edited', age: null });
    });

    const commandStack = editor.get('commandStack');
    commandStack.undo();

    await waitFor(() => {
      const output = JSON.parse(playground.getResultView().getValue());
      expect(output).to.have.property('name', 'Edited');
      expect(output).not.to.have.property('age');
    });

    commandStack.redo();

    await waitFor(() => {
      expect(JSON.parse(playground.getResultView().getValue())).to.include({ name: 'Edited', age: null });
    });
  });

  it('retains edited repeating data across a schema change', async function() {
    viewer._setState({
      data: {
        ...viewer._getState().data,
        items: [ { value: 'First' }, { value: 'Second' } ]
      }
    });

    addField(editor, 'age', 'number');

    await waitFor(() => {
      const output = JSON.parse(playground.getResultView().getValue());
      expect(output).to.have.property('age', null);
      expect(output.items).to.eql([ { value: 'First' }, { value: 'Second' } ]);
    });
  });

  it('does not carry preview edits into an imported form', async function() {
    updateField(viewer, 'name', 'Edited');

    await editor.importSchema({ ...schema, id: 'another-form' });

    await waitFor(() => {
      expect(viewer._getState().schema.id).to.equal('another-form');
      expect(viewer._getState().data.name).to.equal('Initial');
    });
  });
});

function updateField(viewer, id, value) {
  const fieldInstance = viewer.get('formFieldInstanceRegistry').getAllKeyed().find(field => field.id === id);

  viewer._update({ fieldInstance, value });
}

function addField(editor, key, type) {
  editor.get('modeling').addFormField(
    { id: key, key, type, label: key },
    editor._getState().schema
  );
}
