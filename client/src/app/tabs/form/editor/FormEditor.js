/**
 * Copyright Camunda Services GmbH and/or licensed to Camunda Services GmbH
 * under one or more contributor license agreements. See the NOTICE file
 * distributed with this work for additional information regarding copyright
 * ownership.
 *
 * Camunda licenses this file to you under the MIT; you may not use this file
 * except in compliance with the MIT License.
 */

import { CamundaFormPlayground } from '@camunda/form-playground';

import { retainPreviewData } from './retainPreviewData';

export class FormPlayground extends CamundaFormPlayground {
  constructor(options) {
    super(options);

    this.once('formPlayground.rendered', () => {
      retainPreviewData(this.getEditor(), this.getForm());
    });
  }
}

export { createCamundaFormPlayground } from '@camunda/form-playground';
