import {reactive} from 'vue';
import {TurnController, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import {InputResponse} from '@/common/inputs/InputResponse';
import {PlayerInputModel} from '@/common/models/PlayerInputModel';

/** A `TurnController` for `waitingFor` that records submitted responses, and a `provide` entry for mounting with it. */
export function fakeTurnController(waitingFor: PlayerInputModel | undefined = undefined) {
  const responses: Array<InputResponse> = [];
  const controller = reactive(new TurnController(() => waitingFor, (response) => responses.push(response))) as TurnController;
  return {
    controller,
    responses,
    provide: {[TURN_CONTROLLER_KEY as symbol]: controller},
  };
}
