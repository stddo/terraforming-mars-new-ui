// Common code shared between PlayerHome and SpectatorHome:
// hotkey navigation, the keyboard shortcuts dialog, context tabs, and tile view cycling.
import {defineComponent} from 'vue';
import {SpaceId} from '@/common/Types';
import {KeyboardNavigation} from '@/client/components/KeyboardNavigation';
import {nextTileView, TileView} from '@/client/components/board/TileView';
import {ContextTab, ContextTabId} from '@/client/components/layout/contextTabsList';

type DataModel = {
  tileView: TileView;
  keyboardShortcutOpened: boolean;
  /** The tab shown in the context panel next to the board. */
  selectedTab: ContextTabId;
}

const HIGHLIGHT_REGIONS = ['main_board', 'moon_board', 'moon_board_outer_spaces'];
const HIGHLIGHT_MILLIS = 3000;

/** Briefly highlights the board space `spaceId`, if it is on screen. */
export function highlightSpace(spaceId: SpaceId): void {
  for (const region of HIGHLIGHT_REGIONS) {
    const board = document.getElementById(region);
    if (board === null) {
      continue;
    }
    for (const element of board.getElementsByClassName('board-log-highlight')) {
      if (element.getAttribute('data_log_highlight_id') === spaceId) {
        element.classList.add('highlight');
        setTimeout(() => element.classList.remove('highlight'), HIGHLIGHT_MILLIS);
        return;
      }
    }
  }
}

export const HomeMixin = defineComponent({
  name: 'HomeMixin',
  data(): DataModel {
    return {
      tileView: 'show',
      keyboardShortcutOpened: false,
      selectedTab: 'tableau',
    };
  },
  methods: {
    /** The context tabs of this screen. Components using this mixin override it. */
    contextTabs(): Array<ContextTab> {
      return [];
    },
    navigatePage(event: KeyboardEvent) {
      // Most '?' are shifted, so process this before the action that exits early with modifiers
      if (event.key === '?') {
        this.keyboardShortcutOpened = !this.keyboardShortcutOpened;
        return;
      }
      if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const inputSource = event.target as Node;
      if (inputSource.nodeName.toLowerCase() === 'input') {
        return;
      }
      const tabIds: Partial<Record<string, ContextTabId>> = {
        [KeyboardNavigation.PLAYERSOVERVIEW]: 'tableau',
        [KeyboardNavigation.COLONIES]: 'colonies',
      };
      const tabId = tabIds[event.code];
      if (tabId !== undefined) {
        event.preventDefault();
        this.selectTab(tabId);
      } else if (event.code.startsWith('Digit')) {
        const ASCII_ONE = '1'.charCodeAt(0);
        const index = event.code.charCodeAt(5) - ASCII_ONE;
        const tabs = this.contextTabs();
        if (index >= 0 && index < tabs.length) {
          this.selectTab(tabs[index].id);
        }
      }
    },
    /** Shows the tab `tabId` when it exists in this game. */
    selectTab(tabId: ContextTabId): void {
      if (this.contextTabs().some((tab) => tab.id === tabId)) {
        this.selectedTab = tabId;
      }
    },
    cycleTileView(): void {
      this.tileView = nextTileView(this.tileView);
    },
    onSpaceClicked(spaceId: SpaceId): void {
      if (spaceId.startsWith('m')) {
        this.selectTab('moon');
        // Waits for the moon tab to render before highlighting.
        this.$nextTick(() => highlightSpace(spaceId));
      } else {
        highlightSpace(spaceId);
      }
    },
  },
  mounted() {
    window.addEventListener('keydown', this.navigatePage);
  },
  unmounted() {
    window.removeEventListener('keydown', this.navigatePage);
  },
});
