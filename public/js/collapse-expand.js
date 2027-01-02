/*!
 * @file Collapse/expand text blocks
 * @author Benjamin Hare (https://www.benhare.com/)
 * @copyright 2026 Benjamin Hare
 */

// get cache key
function getCacheKey(element) {
  const widgetId = element.dataset.widgetId;
  return widgetId ? `collapse_expand_${widgetId}` : null;
}

// get data from cache
function getCacheData(cacheKey) {
  if (!cacheKey) return;
  try {
    const cacheData = sessionStorage.getItem(cacheKey);
    return cacheData ? JSON.parse(cacheData) : null;
  } catch {
    return null;
  }
}

// set data to cache
function setCacheData(cacheKey, cacheObject) {
  if (!cacheKey) return;
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(cacheObject));
  } catch {}
}

// create button
function createButton({ text, ariaExpanded, ariaControls }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = text;
  btn.classList.add('btn', 'btn-collapse-expand');
  btn.setAttribute('aria-expanded', ariaExpanded);
  btn.setAttribute('aria-controls', ariaControls);

  return btn;
}

// generate preview
function generatePreview(text, previewLength) {
  let preview = text.slice(0, previewLength);
  if (preview.match(/.+\s+/)) {
    preview = preview.slice(0, preview.lastIndexOf(' '));
  }
  preview = `${preview}... `;

  const lines = preview.split(/\n/);
  const paragraphs = lines.map((line) => {
    const p = document.createElement('p');
    p.textContent = line;
    return p;
  });

  return paragraphs;
}

// clean text string so we can operate on it
function cleanString(text) {
  text = text.replace(/^[\r\n\s]+/, '');
  text = text.replace(/[\r\n\s]+$/, '');
  text = text.replace(/[\r\n]+\s*/g, ' \n');

  return text;
}

// get numeric configuration value
function getNumericConfigVal({ sourceElement, optionName, optionDefault }) {
  const value = sourceElement.dataset[optionName];
  if (value === undefined || value === '') {
    return optionDefault;
  }

  const number = Number(value);
  return Number.isNaN(number) ? optionDefault : number;
}

// get preview length
function getPreviewLength(sourceElement) {
  const desktopViewWidth = getNumericConfigVal({
    sourceElement: sourceElement,
    optionName: 'desktopViewWidth',
    optionDefault: 568,
  });
  if (window.innerWidth >= desktopViewWidth) {
    return getNumericConfigVal({
      sourceElement: sourceElement,
      optionName: 'desktopPreviewLength',
      optionDefault: 240,
    });
  }

  return getNumericConfigVal({
    sourceElement: sourceElement,
    optionName: 'mobilePreviewLength',
    optionDefault: 120,
  });
}

// get minimum remainder length
function getRemainderMinLength(sourceElement) {
  return getNumericConfigVal({
    sourceElement: sourceElement,
    optionName: 'remainderMinLength',
    optionDefault: 360,
  });
}

// determine whether text should be collapsed
function doCollapse(text, previewLength, remainderMinLength) {
  return text.length >= previewLength + remainderMinLength;
}

// get context object
function getContextObj(sourceElement) {
  const targetId = sourceElement.dataset.targetId;
  const targetElement = targetId ? document.getElementById(targetId) : null;
  if (!targetElement) return null;

  return {
    targetId,
    targetElement,
    cacheKey: getCacheKey(sourceElement),
    text: cleanString(sourceElement.textContent),
    previewLength: getPreviewLength(sourceElement),
    remainderMinLength: getRemainderMinLength(sourceElement),
  };
}

// contract text
function shortenText(sourceElement) {
  const context = getContextObj(sourceElement);
  if (!context) return;

  const {
    targetId,
    targetElement,
    cacheKey,
    text,
    previewLength,
    remainderMinLength,
  } = context;

  if (doCollapse(text, previewLength, remainderMinLength)) {
    const preview = generatePreview(text, previewLength);
    const btn = createButton({
      text: 'Show more',
      ariaExpanded: false,
      ariaControls: targetId,
    });
    btn.addEventListener('click', () => {
      lengthenText(sourceElement);
    });

    targetElement.replaceChildren(...preview);
    targetElement.appendChild(btn);

    setCacheData(cacheKey, { state: 'collapsed' });
  } else {
    targetElement.replaceChildren(...sourceElement.cloneNode(true).childNodes);
  }

  sourceElement.style.display = 'none';
  targetElement.style.display = 'block';
}

// expand text
function lengthenText(sourceElement) {
  const context = getContextObj(sourceElement);
  if (!context) return;

  const {
    targetId,
    targetElement,
    cacheKey,
    text,
    previewLength,
    remainderMinLength,
  } = context;

  targetElement.replaceChildren(...sourceElement.cloneNode(true).childNodes);

  if (doCollapse(text, previewLength, remainderMinLength)) {
    const btn = createButton({
      text: 'Show less',
      ariaExpanded: true,
      ariaControls: targetId,
    });
    btn.addEventListener('click', () => {
      shortenText(sourceElement);
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    targetElement.appendChild(btn);
  }

  sourceElement.style.display = 'none';
  targetElement.style.display = 'block';

  setCacheData(cacheKey, { state: 'expanded' });
}

// main function
function collapseExpand() {
  // abbreviate text on load
  const targetElements = document.querySelectorAll('[data-collapse-expand]');
  targetElements.forEach((el) => {
    const cacheKey = getCacheKey(el);
    const cacheData = getCacheData(cacheKey);
    if (cacheData) {
      // collapse/expand as per cache (e.g. reload or window resize).
      const state = cacheData.state;
      if (state === 'collapsed') {
        shortenText(el);
      } else {
        lengthenText(el);
      }
    } else {
      // first time, no cache.
      shortenText(el);
    }
  });
}

// run on load
collapseExpand();

// run on resize
let resizeTimer;
let lastWindowWidth = window.innerWidth;

window.addEventListener('resize', () => {
  if (lastWindowWidth !== window.innerWidth) {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      collapseExpand();
      lastWindowWidth = window.innerWidth;
    }, 250);
  }
});
