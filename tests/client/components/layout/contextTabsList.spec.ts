import {expect} from 'chai';
import {tabForInput} from '@/client/components/layout/contextTabsList';
import {PlayerInputModel} from '@/common/models/PlayerInputModel';

describe('contextTabsList', () => {
  for (const run of [
    {name: 'colony', input: {type: 'colony', title: '', buttonLabel: '', coloniesModel: []}, expected: 'colonies'},
    {name: 'party', input: {type: 'party', title: '', buttonLabel: '', parties: []}, expected: 'turmoil'},
    {name: 'moon space', input: {type: 'space', title: '', buttonLabel: '', spaces: ['m01', 'm02']}, expected: 'moon'},
    {name: 'mars space', input: {type: 'space', title: '', buttonLabel: '', spaces: ['04', 'm02']}, expected: undefined},
    {name: 'option', input: {type: 'option', title: '', buttonLabel: ''}, expected: undefined},
  ]) {
    it('tabForInput ' + run.name, () => {
      expect(tabForInput(run.input as PlayerInputModel)).eq(run.expected);
    });
  }
});
