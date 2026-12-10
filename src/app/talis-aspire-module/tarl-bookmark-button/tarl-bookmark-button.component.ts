import {
  Component,
  Input,
  OnInit,
  DoCheck,
  Inject,
  Optional,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import {
  getTalisAspireConfig,
  TalisAspireConfig,
  extractMmsIds,
  buildOpenUrlParams,
} from '../talis-aspire.config';

interface BookmarkableItem {
  url: string;
  title: string;
  actionText: string;
}

@Component({
  selector: 'custom-tarl-bookmark-button',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  templateUrl: './tarl-bookmark-button.component.html',
  styleUrl: './tarl-bookmark-button.component.scss',
})
export class TarlBookmarkButtonComponent implements OnInit, DoCheck {
  @Input() private hostComponent!: any; // Provided by Primo NDE

  bookmarkableItems: BookmarkableItem[] = [];
  displayButton = true;
  private config!: TalisAspireConfig;

  // Tracks the last searchResult we built bookmark URLs for, so we can detect
  // when Primo swaps in a different record (see ngDoCheck).
  private lastSearchResult: unknown;

  constructor(
    @Optional() @Inject('MODULE_PARAMETERS') private moduleParameters: any,
  ) {}

  ngOnInit(): void {
    // Load configuration from MODULE_PARAMETERS
    try {
      this.config = getTalisAspireConfig(this.moduleParameters);
      this.displayButton = this.config.displayBookmarkThisButton ?? true;
    } catch (error) {
      console.error('Failed to load Talis Aspire configuration:', error);
      return;
    }

    if (!this.displayButton) {
      return;
    }

    // Initial build for the record present when the component is created.
    this.lastSearchResult = this.hostComponent?.searchResult;
    this.buildBookmarkableItems();
  }

  ngDoCheck(): void {
    // Primo reuses this component instance when the user navigates between
    // records in full display (e.g. the next/previous record buttons). It does
    // not re-bind the hostComponent input, so ngOnChanges never fires; instead
    // it reassigns hostComponent.searchResult to a new record object. Detect
    // that reference change and rebuild the bookmark URLs for the new record.
    if (!this.config || !this.displayButton) {
      return;
    }
    const currentSearchResult = this.hostComponent?.searchResult;
    if (currentSearchResult !== this.lastSearchResult) {
      this.lastSearchResult = currentSearchResult;
      this.buildBookmarkableItems();
    }
  }

  private buildBookmarkableItems(): void {
    // Clear any items carried over from the previously displayed record.
    this.bookmarkableItems = [];

    // Get search result from host component
    const item = this.hostComponent?.searchResult;
    if (!item) {
      return;
    }

    // Extract MMS IDs for this item
    const mmsIds = extractMmsIds(item, this.config.mmsIdInstitutionCode);

    if (mmsIds.length > 0) {
      // Create bookmarkable items for each MMS ID
      this.bookmarkableItems = mmsIds.map((mmsId) => ({
        url: `${this.config.baseUrl}ui/forms/bookmarklet.html?bibid=${mmsId}`,
        title: this.config.bookmarkThisTitleAttribute!,
        actionText: this.config.bookmarkThisButtonText!,
      }));
    } else {
      // No MMS ID found, try to build OpenURL from addata
      const addata = item?.pnx?.addata;
      if (addata) {
        const openUrlParams = buildOpenUrlParams(addata);
        if (openUrlParams) {
          this.bookmarkableItems = [
            {
              url: `${this.config.baseUrl}ui/forms/bookmarklet.html?${openUrlParams}`,
              title: this.config.bookmarkThisTitleAttribute!,
              actionText: this.config.bookmarkThisButtonText!,
            },
          ];
        }
      }
    }
  }

  onBookmarkClick(url: string): void {
    window.location.href = url;
  }
}
