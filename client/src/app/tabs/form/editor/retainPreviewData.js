/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

export function retainPreviewData(editor, viewer) {
  let schemaChanged = false;
  let previousState;
  let previousFiles;

  editor.on('changed', () => {
    schemaChanged = true;
  });

  editor.on('import.done', () => {
    schemaChanged = false;
  });

  viewer.on('form.clear', 2000, () => {
    previousState = viewer._getState();
    previousFiles = viewer.get('fileRegistry').getAllFiles();
  });

  // Schema changes reimport the viewer using the input data, clearing its edits and files.
  viewer.on('import.done', ({ error }) => {
    const stateBeforeImport = previousState;
    const filesBeforeImport = previousFiles;
    const shouldRestore = schemaChanged && !error && stateBeforeImport && stateBeforeImport.schema;

    schemaChanged = false;
    previousState = null;
    previousFiles = null;

    if (!shouldRestore) {
      return;
    }

    const state = viewer._getState();
    const data = mergePreviewData(stateBeforeImport.initialData, stateBeforeImport.data, state.data);
    const initializedData = viewer._getInitializedFieldData(data);
    const fileRegistry = viewer.get('fileRegistry');

    for (const [ key, files ] of filesBeforeImport) {
      if (containsValue(initializedData, key)) {
        fileRegistry.setFiles(key, files);
      }
    }

    viewer._setState({ data: initializedData });
  });
}

function mergePreviewData(initial, current, next) {
  if (Array.isArray(initial) && Array.isArray(current) && Array.isArray(next)) {
    if (initial.length !== next.length) {
      return next;
    }

    return current.map((value, index) => {
      return index < initial.length
        ? mergePreviewData(initial[index], value, next[index])
        : value;
    });
  }

  if (isObject(initial) && isObject(current) && isObject(next)) {
    const result = { ...next };

    for (const key of Object.keys(current)) {
      if (hasOwn(initial, key) && hasOwn(next, key)) {
        result[key] = mergePreviewData(initial[key], current[key], next[key]);
      } else if (!hasOwn(initial, key) && !hasOwn(next, key)) {
        result[key] = current[key];
      }
    }

    for (const key of Object.keys(initial)) {
      if (!hasOwn(current, key) && hasOwn(next, key) && equal(initial[key], next[key])) {
        delete result[key];
      }
    }

    return result;
  }

  return equal(initial, next) ? current : next;
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function equal(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function containsValue(data, value) {
  if (data === value) {
    return true;
  }

  if (data && typeof data === 'object') {
    return Object.values(data).some(item => containsValue(item, value));
  }

  return false;
}
