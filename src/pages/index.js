import * as React from "react"
import DumbTextarea from "../components/DumbTextarea"
import FormTextarea from "../components/FormTextarea"
import SvgImage from '../components/SvgImage'
import Accordion from "../components/Accordion"
import FixedDimensions from "../components/FixedDimensions"
import CumulativeAlterations from "../components/CumulativeAlterations"
import mixpanel from 'mixpanel-browser';
import { Helmet } from "react-helmet"

mixpanel.init('951229746a9235dd49749d8f6490ac83', {debug: true, ignore_dnt: true})
mixpanel.track('Website Visit')

function removeNewlines(svg){
  return svg.replace(/(\r\n|\n|\r)/gm, " ");  // New lines
}

function removeWhitespace(svg){
  svg = svg.replace(/>\s{1,}</g, `><`);      // One of more spaces between groups or tags
  return svg.replace(/\s{2,}/g, ` `);         // Double or more spaces
}

function regexEncode(svg){
  svg = svg.replace(/>\s{1,}</g, `><`);
  svg = svg.replace(/\s{2,}/g, ` `);
  // Properly encode all special characters including spaces
  return encodeURIComponent(svg);
}

function prefixDataType(svg,type){
  return "data:image/svg+"+ type +"," + svg;
}

function prefixURLDoubleQuotes(svg){
  return "url(\"" + svg + "\")";
}

function prefixBackgroundImage(svg,type){
  svg = prefixDataType(svg,type)
  svg = prefixURLDoubleQuotes(svg)
  return 'background-image: ' + svg + ';';
}

function prefixIMG(svg,type){
  svg = prefixDataType(svg,type)
  return '<img src="' + svg + '">';
}

function prefixObject(svg,type){
  svg = prefixDataType(svg,type)
  return '<object type="image/svg+' + type + '" data="' + svg + '"></object>';
}

function doublesToSingles(svg){
  return svg.replace(/"/g, "'")
}

function singlesToDoubles(svg){
  return svg.replace(/'/g, "\"")
}

function removeColour(svg){
  svg = svg.replace(/fill=".*?"/g, "")
  svg = svg.replace(/stroke=".*?"/g, "")
  svg = svg.replace(/stroke-width=".*?"/g, "")
  return svg.replace(/fill-rule=".*?"/g, "") 
}

function removeTransforms(svg){
  return svg.replace(/transform=".*?"/g, "")
}

function removeGroups(svg){
  svg = svg.replace(/(<g.*?>|<\/g\s*?>)/g, "")
  svg = removeNewlines(svg)
  return removeWhitespace(svg)
}

function removeInlineCSS(svg){
  return svg.replace(/\s+style="[^"]*"/g, "")
}

function removeIDs(svg){
  return svg.replace(/\s+id="[^"]*"/g, "")
}

function removeClasses(svg){
  return svg.replace(/\s+class="[^"]*"/g, "")
}

function removeCSSProperties(svg){
  svg = removeInlineCSS(svg)
  svg = removeIDs(svg)
  return removeClasses(svg)
}

function base64(svg){
  svg = doublesToSingles(svg)
  svg = removeWhitespace(svg)
  return btoa(svg)
}

function cropSvg(svgString) {
  if (!svgString || typeof svgString !== 'string') {
    return svgString;
  }

  try {
    // Create a temporary container to parse the SVG
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
    const svgElement = svgDoc.querySelector('svg');
    
    if (!svgElement) {
      return svgString;
    }

    // Tags to exclude from bounding box calculation
    const excludedTags = ["defs", "g", "foreignObject", "svg", "style", "title", "desc"];
    
    // Create a temporary container to render the SVG for measurement
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.visibility = 'hidden';
    tempContainer.style.width = '10000px';
    tempContainer.style.height = '10000px';
    tempContainer.style.top = '-10000px';
    tempContainer.style.left = '-10000px';
    tempContainer.style.overflow = 'visible';
    document.body.appendChild(tempContainer);

    // Clone the SVG to avoid modifying the original
    const clonedSvg = svgElement.cloneNode(true);
    
    // Remove existing viewBox, width, height attributes to get natural size
    clonedSvg.removeAttribute('viewBox');
    clonedSvg.removeAttribute('width');
    clonedSvg.removeAttribute('height');
    
    // Append to container for measurement
    tempContainer.appendChild(clonedSvg);

    // Force a reflow to ensure elements are rendered
    void tempContainer.offsetHeight;

    // Get all visible elements recursively
    const getAllElements = (element, elements = []) => {
      if (element.nodeType === Node.ELEMENT_NODE) {
        elements.push(element);
        if (element.childNodes && element.childNodes.length) {
          Array.from(element.childNodes).forEach(child => {
            getAllElements(child, elements);
          });
        }
      }
      return elements;
    };

    const allElements = getAllElements(clonedSvg);
    const visibleElements = allElements.filter(element => {
      if (!element.tagName) return false;
      
      const tagName = element.tagName.toLowerCase();
      if (excludedTags.includes(tagName)) return false;
      
      const parent = element.parentElement;
      if (parent && parent.hasAttribute('mask')) return false;
      if (parent && parent.tagName && parent.tagName.toLowerCase() === 'defs') return false;
      
      const rect = element.getBoundingClientRect();
      if (!rect.width && !rect.height) return false;
      
      const style = getComputedStyle(element);
      if (style.stroke === 'none' && style.fill === 'none') return false;
      
      return true;
    });

    // Calculate bounding box
    let coords = {
      top: Infinity,
      left: Infinity,
      bottom: -Infinity,
      right: -Infinity
    };

    visibleElements.forEach(element => {
      const rect = element.getBoundingClientRect();
      let top = rect.top - tempContainer.getBoundingClientRect().top;
      let left = rect.left - tempContainer.getBoundingClientRect().left;
      let bottom = rect.bottom - tempContainer.getBoundingClientRect().top;
      let right = rect.right - tempContainer.getBoundingClientRect().left;

      // Account for stroke width
      const style = getComputedStyle(element);
      const stroke = style.stroke;
      const strokeWidthStr = style.strokeWidth;
      const strokeWidth = parseFloat(strokeWidthStr) || 0;
      
      if (stroke !== 'none' && strokeWidth > 0) {
        const halfStroke = strokeWidth / 2;
        top -= halfStroke;
        left -= halfStroke;
        bottom += halfStroke;
        right += halfStroke;
      }

      if (top < coords.top) coords.top = top;
      if (left < coords.left) coords.left = left;
      if (right > coords.right) coords.right = right;
      if (bottom > coords.bottom) coords.bottom = bottom;
    });

    // Clean up temporary container
    document.body.removeChild(tempContainer);

    // If no valid coordinates found, return original
    if (coords.top === Infinity || coords.left === Infinity || 
        coords.right === -Infinity || coords.bottom === -Infinity) {
      return svgString;
    }

    // Format viewBox numbers (round to 2 decimal places)
    const formatViewBoxNum = (num) => {
      return Number(num.toFixed(2));
    };

    const viewBoxX = formatViewBoxNum(coords.left);
    const viewBoxY = formatViewBoxNum(coords.top);
    const viewBoxWidth = formatViewBoxNum(coords.right - coords.left);
    const viewBoxHeight = formatViewBoxNum(coords.bottom - coords.top);

    // Update the original SVG element
    svgElement.setAttribute('viewBox', `${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`);
    svgElement.removeAttribute('width');
    svgElement.removeAttribute('height');

    // Serialize back to string
    const serializer = new XMLSerializer();
    return serializer.serializeToString(svgDoc);
    
  } catch (error) {
    console.error('Error cropping SVG:', error);
    return svgString;
  }
}


class IndexPage extends React.Component {
  constructor(props) {
    super(props);
    this.handleSvgRawChange = this.handleSvgRawChange.bind(this);
    this.handleApply = this.handleApply.bind(this);
    this.handleFixedDimensionsChange = this.handleFixedDimensionsChange.bind(this);
    this.handleUndo = this.handleUndo.bind(this);
    this.handleRedo = this.handleRedo.bind(this);
    this.handleReset = this.handleReset.bind(this);
    this.handleDarkModeToggle = this.handleDarkModeToggle.bind(this);
    this.handleResizeStart = this.handleResizeStart.bind(this);
    this.handleResizeMove = this.handleResizeMove.bind(this);
    this.handleResizeEnd = this.handleResizeEnd.bind(this);

    // Refs for resize functionality
    this.resizeHandleRef = React.createRef();
    this.previewContainerRef = React.createRef();
    this.mainContentRef = React.createRef();

    this.state = {
      svgRawCode              : '',
      originalSvgCode         : '',  // First pasted code
      history                 : [],  // History stack for undo
      historyIndex            : -1,  // Current position in history

      svgUrlregexEncoded      : '',
      svgCSSReadyInline       : '',
      svgHTMLimg              : '',
      svgHTMLobject           : '',

      svgBase64Encoded        : '',
      svgCSSReadyInlineB64    : '',
      svgHTMLimgB64           : '',
      svgHTMLobjectB64        : '',

      svgRawCodeOneLine       : '',
      svgRawSingleQuotes      : '',
      svgRawDoubleQuotes      : '',
      svgRawCodeNoColour      : '',
      svgRawCodeNoTransforms  : '',
      svgRawCodeNoGroups      : '',
      svgRawCodeNoInlineCSS   : '',
      svgRawCodeNoIDs         : '',
      svgRawCodeNoClasses     : '',
      svgRawCodeNoCSSProps    : '',
      svgRawCodeFixedDims     : '',
      svgRawCodeCropped       : '',
      fixedDimensionsSVG      : '',

      svgEncodedUri           : '',
      svgUrlComponentEncoded  : '',

      isResizing              : false,
      sidebarWidth            : null,  // Will be set from localStorage or default

    };
  }

  

  handleSvgRawChange(svg, addToHistory = true) {
    // If this is the first paste, save as original
    if (!this.state.originalSvgCode && svg) {
      this.setState({ originalSvgCode: svg });
    }

    // Add to history if not from undo/redo
    if (addToHistory) {
      const newHistory = this.state.history.slice(0, this.state.historyIndex + 1);
      newHistory.push(svg);
      this.setState({
        history: newHistory,
        historyIndex: newHistory.length - 1
      });
    }

    /** Raw Code */
    this.setState({svgRawCode:              svg});

    /** URL-Encoded */
    this.setState({svgUrlregexEncoded:      regexEncode(svg)});
    this.setState({svgCSSReadyInline:       prefixBackgroundImage(regexEncode(doublesToSingles(svg)), 'xml')  });
    this.setState({svgHTMLimg:              prefixIMG(regexEncode(doublesToSingles(svg)), 'xml')  });
    this.setState({svgHTMLobject:           prefixObject(regexEncode(doublesToSingles(svg)), 'xml')  });

    /** Base64 Encoded */
    this.setState({svgBase64Encoded:        base64(svg)});
    this.setState({svgCSSReadyInlineB64:    prefixBackgroundImage(base64(doublesToSingles(svg)), 'xml;base64')  });
    this.setState({svgHTMLimgB64:           prefixIMG(base64(doublesToSingles(svg)), 'xml;base64')  });
    this.setState({svgHTMLobjectB64:        prefixObject(base64(doublesToSingles(svg)), 'xml;base64')  });

    /** Alterations */
    this.setState({svgRawCodeOneLine:       removeNewlines(removeWhitespace(svg))});
    this.setState({svgRawSingleQuotes:      doublesToSingles(svg)});
    this.setState({svgRawDoubleQuotes:      singlesToDoubles(svg)});
    this.setState({svgRawCodeNoColour:      removeColour(svg)});
    this.setState({svgRawCodeNoTransforms:  removeTransforms(svg)});
    this.setState({svgRawCodeNoGroups:      removeGroups(svg)});
    this.setState({svgRawCodeNoInlineCSS:   removeInlineCSS(svg)});
    this.setState({svgRawCodeNoIDs:         removeIDs(svg)});
    this.setState({svgRawCodeNoClasses:     removeClasses(svg)});
    this.setState({svgRawCodeNoCSSProps:   removeCSSProperties(svg)});
    
    /** Crop SVG - Remove blank space from margins */
    // Use setTimeout to ensure DOM is ready for measurement
    setTimeout(() => {
      try {
        const croppedSvg = cropSvg(svg);
        this.setState({svgRawCodeCropped: croppedSvg});
        // Initialize fixed dimensions with cropped SVG
        this.setState({fixedDimensionsSVG: croppedSvg});
      } catch (error) {
        console.error('Error in cropSvg:', error);
        this.setState({svgRawCodeCropped: svg});
        this.setState({fixedDimensionsSVG: svg});
      }
    }, 100);

    /** Other Encodings */
    this.setState({svgEncodedUri:           encodeURI(svg)});
    this.setState({svgUrlComponentEncoded:  encodeURIComponent(svg)});
  }

  handleApply(svg) {
    this.handleSvgRawChange(svg);
  }

  componentDidMount() {
    // Initialize dark mode
    this.initializeDarkMode();
    // Initialize resize functionality
    this.initializeResize();
  }

  componentWillUnmount() {
    // Clean up event listeners if component unmounts during resize
    if (this.state.isResizing) {
      document.removeEventListener('mousemove', this.handleResizeMove);
      document.removeEventListener('mouseup', this.handleResizeEnd);
      document.body.classList.remove('resizing');
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
  }

  initializeResize() {
    // Load saved width from localStorage or use default
    const savedWidth = localStorage.getItem('previewContainerWidth');
    if (savedWidth) {
      this.setState({ sidebarWidth: parseInt(savedWidth, 10) });
      // Apply the width after a short delay to ensure DOM is ready
      setTimeout(() => {
        if (this.previewContainerRef.current) {
          this.previewContainerRef.current.style.width = `${savedWidth}px`;
          this.previewContainerRef.current.style.flexShrink = '0';
        }
      }, 0);
    }
  }

  handleResizeStart(e) {
    e.preventDefault();
    
    // Only allow resizing on desktop (lg breakpoint and above)
    if (window.innerWidth < 1024) {
      return;
    }
    
    this.setState({ isResizing: true });
    
    // Add global event listeners
    document.addEventListener('mousemove', this.handleResizeMove);
    document.addEventListener('mouseup', this.handleResizeEnd);
    
    // Prevent text selection during resize
    document.body.classList.add('resizing');
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'w-resize';
  }

  handleResizeMove(e) {
    if (!this.state.isResizing) return;
    
    const previewContainer = this.previewContainerRef.current;
    const appContainer = previewContainer?.parentElement;
    
    if (!previewContainer || !appContainer) return;

    // Get the container's bounding box
    const containerRect = appContainer.getBoundingClientRect();
    
    // Calculate new width based on mouse position
    // Mouse X relative to the right edge of the container
    const mouseX = e.clientX;
    const containerRight = containerRect.right;
    const newWidth = containerRight - mouseX;
    
    // Set minimum and maximum widths
    const minWidth = 200;  // Minimum width in pixels
    const maxWidth = containerRect.width * 0.6;  // Maximum 60% of container width
    
    // Clamp the width
    const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
    
    // Apply the new width
    previewContainer.style.width = `${clampedWidth}px`;
    previewContainer.style.flexShrink = '0';
    previewContainer.style.flexGrow = '0';
  }

  handleResizeEnd() {
    if (!this.state.isResizing) return;
    
    this.setState({ isResizing: false });
    
    // Remove global event listeners
    document.removeEventListener('mousemove', this.handleResizeMove);
    document.removeEventListener('mouseup', this.handleResizeEnd);
    
    // Restore text selection
    document.body.classList.remove('resizing');
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    
    // Save the width to localStorage
    if (this.previewContainerRef.current) {
      const width = this.previewContainerRef.current.offsetWidth;
      localStorage.setItem('previewContainerWidth', width.toString());
      this.setState({ sidebarWidth: width });
    }
  }

  initializeDarkMode() {
    const htmlElement = document.documentElement;
    const darkModeToggle = document.getElementById('darkModeToggle');
    
    if (!darkModeToggle) return;
    
    // Check for saved dark mode preference or default to light
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'enabled') {
      htmlElement.classList.add('dark-mode');
      darkModeToggle.checked = true;
    } else {
      htmlElement.classList.remove('dark-mode');
      darkModeToggle.checked = false;
    }
  }

  handleDarkModeToggle(event) {
    const htmlElement = document.documentElement;
    const isChecked = event.target.checked;
    
    if (isChecked) {
      htmlElement.classList.add('dark-mode');
      localStorage.setItem('darkMode', 'enabled');
    } else {
      htmlElement.classList.remove('dark-mode');
      localStorage.setItem('darkMode', 'disabled');
    }
  }

  handleFixedDimensionsChange(svg) {
    this.setState({svgRawCodeFixedDims: svg});
  }

  handleUndo() {
    if (this.state.historyIndex > 0) {
      const newIndex = this.state.historyIndex - 1;
      const svg = this.state.history[newIndex];
      this.setState({ historyIndex: newIndex });
      this.handleSvgRawChange(svg, false);
    }
  }

  handleRedo() {
    if (this.state.historyIndex < this.state.history.length - 1) {
      const newIndex = this.state.historyIndex + 1;
      const svg = this.state.history[newIndex];
      this.setState({ historyIndex: newIndex });
      this.handleSvgRawChange(svg, false);
    }
  }

  handleReset() {
    if (this.state.originalSvgCode) {
      this.handleSvgRawChange(this.state.originalSvgCode);
    }
  }


  render() {

    return (
      <main>

        <Helmet htmlAttributes={{ lang: 'en',}}>
          <meta charSet="utf-8" />
          <title>SVG Encoder</title>
          <link rel="canonical" href="http://svgencode.com" />
          <meta name="description" content="SVG URI-Encoder and Base64 Converter Tool." />
          
          {/* Google Fonts */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,100..700;1,100..700&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet" />
        </Helmet>

        {/* Help Dialog */}
        <dialog id="helpDialog" className="help-dialog">
          <div className="dialog-content">
            <h2 className="dialog-title">SVG Encoder Help</h2>
            <div className="dialog-body">
              <p>This tool helps you convert and modify SVG code for use in CSS and HTML.</p>
              <h3>Main Features:</h3>
              <ul>
                <li><strong>SVG Raw Code:</strong> Paste your SVG code here. This is the main input area.</li>
                <li><strong>Cropped SVG:</strong> Automatically removes blank space from margins.</li>
                <li><strong>Fixed Dimensions:</strong> Resize your SVG with width/height inputs while maintaining aspect ratio.</li>
                <li><strong>Alterations:</strong> Apply various modifications like removing colors, transforms, groups, etc.</li>
                <li><strong>Encoding Options:</strong> Convert SVG to URL-encoded or Base64 formats for CSS and HTML use.</li>
              </ul>
              <h3>Buttons:</h3>
              <ul>
                <li><strong>Apply:</strong> Applies the modification to the main textarea.</li>
                <li><strong>Copy:</strong> Copies the code to clipboard.</li>
                <li><strong>Download:</strong> Downloads the SVG as a file.</li>
                <li><strong>Reset:</strong> Restores the original pasted code.</li>
                <li><strong>Undo/Redo:</strong> Navigate through your editing history.</li>
              </ul>
            </div>
            <form method="dialog">
              <button id="closeHelpDialog" className="dialog-close-button">Close</button>
            </form>
          </div>
        </dialog>
        
        <div className="app-container w-full flex flex-col lg:flex-row min-h-screen resizable-container">

          <div className="sidebar-container p-0">
            <div className="sidebar-content sticky top-0 p-4 w-full h-full flex flex-col gap-8">
              <div className="sidebar-header">
                <svg className="logo" xmlns="http://www.w3.org/2000/svg" viewBox="2 2 20 20">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM8.53 13.47C8.82 13.76 8.82 14.24 8.53 14.53C8.38 14.68 8.19 14.75 8 14.75C7.81 14.75 7.62 14.68 7.47 14.53L5.47 12.53C5.18 12.24 5.18 11.76 5.47 11.47L7.47 9.47C7.76 9.18 8.24 9.18 8.53 9.47C8.82 9.76 8.82 10.24 8.53 10.53L7.06 12L8.53 13.47ZM13.69 9.96L11.69 14.63C11.57 14.91 11.29 15.08 11 15.08C10.9 15.08 10.8 15.06 10.71 15.02C10.33 14.86 10.15 14.42 10.32 14.03L12.32 9.36C12.48 8.98 12.92 8.8 13.3 8.97C13.68 9.14 13.85 9.58 13.69 9.96ZM18.53 12.53L16.53 14.53C16.38 14.68 16.19 14.75 16 14.75C15.81 14.75 15.62 14.68 15.47 14.53C15.18 14.24 15.18 13.76 15.47 13.47L16.94 12L15.47 10.53C15.18 10.24 15.18 9.76 15.47 9.47C15.76 9.18 16.24 9.18 16.53 9.47L18.53 11.47C18.82 11.76 18.82 12.24 18.53 12.53Z"></path>
                </svg>
                <h1 className="sidebar-title">SVG Encoder</h1>
              </div>
              <h2 className="sidebar-description">
                A simple tool to convert an SVG into different formats, ready for use in CSS and HTML.
              </h2>
              <button 
                  id="showHelpDialog" 
                  className="btn help-button"
                  onClick={() => {
                    const dialog = document.getElementById('helpDialog');
                    if (dialog) dialog.showModal();
                  }}
                >
                  <svg role="img" viewBox="0 0 400 400">
                    <path d="M199.996,0C89.719,0,0,89.72,0,200c0,110.279,89.719,200,199.996,200C310.281,400,400,310.279,400,200 C400,89.72,310.281,0,199.996,0z M199.996,373.77C104.187,373.77,26.23,295.816,26.23,200 c0-95.817,77.957-173.769,173.766-173.769c95.816,0,173.772,77.953,173.772,173.769 C373.769,295.816,295.812,373.77,199.996,373.77z"></path>
                    <path d="M199.996,91.382c-35.176,0-63.789,28.616-63.789,63.793c0,7.243,5.871,13.115,13.113,13.115 c7.246,0,13.117-5.873,13.117-13.115c0-20.71,16.848-37.562,37.559-37.562c20.719,0,37.566,16.852,37.566,37.562 c0,20.714-16.849,37.566-37.566,37.566c-7.242,0-13.113,5.873-13.113,13.114v45.684c0,7.243,5.871,13.115,13.113,13.115 s13.117-5.872,13.117-13.115v-33.938c28.905-6.064,50.68-31.746,50.68-62.427C263.793,119.998,235.176,91.382,199.996,91.382z"></path>
                    <path d="M200.004,273.738c-9.086,0-16.465,7.371-16.465,16.462s7.379,16.465,16.465,16.465c9.094,0,16.457-7.374,16.457-16.465 S209.098,273.738,200.004,273.738z"></path>
                  </svg>
                  Help
                </button>
              
              <div className="sidebar-menu mt-auto w-full flex">
                <div className="form-check form-switch align-self-center">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    role="switch" 
                    id="darkModeToggle"
                    onChange={this.handleDarkModeToggle}
                  />
                  <label className="form-check-label visually-hidden" htmlFor="darkModeToggle" id="darkModeLabel">Dark Mode</label>
                </div>
                <a className="hover:fill-blue-800 btn btn-icon" href="https://github.com/IORoot/SVGencode" aria-label="View SVG Encoder on GitHub" target="_blank" rel="noopener noreferrer">
                  <svg role="img" width="25" height="25" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
                  </svg>
                </a>
                <a className="hover:fill-blue-800 btn btn-icon" href="https://satoshisea.io/" aria-label="SatoshiSea.io" target="_blank" rel="noopener noreferrer">
                  <svg viewBox="14 14.1 151.93 152.09" fill="currentColor" role="img" width="25" height="25">
                    <path fill="currentColor" d="M14,90c0-19,0-38.1,0-57.1c0-12.1,10.7-20.8,22.5-18.4c11,2.2,18.7,17.7,10.5,28.7c-2.5,3.3-5.6,6-8.4,9.1 C32.5,59.2,28.5,67,28.2,76.4c-0.7,18.6,12.2,34.3,30.5,37.5c8.2,1.4,16,0.6,23.4-3.4c1.2-0.6,1.5-0.4,1.5,0.9 c-0.1,3.1,0,6.2,0,9.2c0,3.8,2.5,6.5,5.9,6.5c3.6,0,6.2-2.7,6.2-6.6c0-6.6,0-13.1,0-19.7c0-1.2,0.3-2.1,1.2-2.9 c2.4-2.2,4.6-4.4,7-6.6c7.7-6.9,18.6-5.6,24.3,3c3.5,5.3,2.8,13.3-1.7,17.9c-4.3,4.4-8.6,8.8-12.9,13.2 c-11.3,11.5-22.6,22.9-33.8,34.4c-4.1,4.2-9.1,6.2-15,6.2c-10.6,0-21.1,0-31.7,0c-8.5,0-15.7-5.3-18.1-13.2 c-0.6-1.9-0.9-3.8-0.9-5.8C14,127.9,14,109,14,90z"></path>
                    <path fill="currentColor" d="M95.7,70.6c0-3.6,0-7.1,0-10.6c0-0.9,0-1.7-0.3-2.6c-0.9-3-3.7-4.9-6.6-4.5c-3,0.4-5.2,2.9-5.3,6 c0,7,0,13.9,0,20.9c0,1.1-0.2,1.9-1,2.6c-2.4,2.3-4.6,4.7-7.1,7c-5.5,5-15,4.8-20.9-0.4c-5.7-5-6.6-13.5-2-19.9 c2.4-3.4,5.6-6.2,8.5-9.2c11.6-11.8,23.3-23.5,35-35.2c2-2.1,4.2-4,6.3-6c3.2-3.1,7-4.5,11.3-4.5c11.4-0.1,22.8-0.1,34.1,0 c10.7,0.1,18.8,9.4,18.2,20.2c-0.4,7.8-0.2,15.7-0.3,23.5c-0.4,27.9,0,55.8-0.2,83.8c0,3.3,0.3,6.6-0.3,9.9 c-1.6,7.9-7.9,13.5-16.2,14.5c-7.1,0.8-14.7-3.7-17.8-10.6c-3.1-6.9-2.5-13.4,2.4-19.2c2.9-3.4,6.3-6.5,9.3-9.9 c9.2-10.6,11.5-22.8,6.9-36C145,77,135.5,68.5,121.3,66c-8.4-1.5-16.3,0.6-23.8,4.2c-0.4,0.2-0.8,0.4-1.2,0.6 C96.2,70.7,96.1,70.6,95.7,70.6z"></path>
                  </svg>
                </a>
                <a className="hover:fill-blue-800 btn btn-icon" href="https://github.com/satoshisea" aria-label="Satoshisea Repo" target="_blank" rel="noopener noreferrer">
                  <svg role="img" width="25" height="25" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
                  </svg>
                </a>
                <button 
                  id="showHelpDialog" 
                  className="btn btn-icon help-button"
                  onClick={() => {
                    const dialog = document.getElementById('helpDialog');
                    if (dialog) dialog.showModal();
                  }}
                >
                  <svg role="img" viewBox="0 0 400 400">
                    <path d="M199.996,0C89.719,0,0,89.72,0,200c0,110.279,89.719,200,199.996,200C310.281,400,400,310.279,400,200 C400,89.72,310.281,0,199.996,0z M199.996,373.77C104.187,373.77,26.23,295.816,26.23,200 c0-95.817,77.957-173.769,173.766-173.769c95.816,0,173.772,77.953,173.772,173.769 C373.769,295.816,295.812,373.77,199.996,373.77z"></path>
                    <path d="M199.996,91.382c-35.176,0-63.789,28.616-63.789,63.793c0,7.243,5.871,13.115,13.113,13.115 c7.246,0,13.117-5.873,13.117-13.115c0-20.71,16.848-37.562,37.559-37.562c20.719,0,37.566,16.852,37.566,37.562 c0,20.714-16.849,37.566-37.566,37.566c-7.242,0-13.113,5.873-13.113,13.114v45.684c0,7.243,5.871,13.115,13.113,13.115 s13.117-5.872,13.117-13.115v-33.938c28.905-6.064,50.68-31.746,50.68-62.427C263.793,119.998,235.176,91.382,199.996,91.382z"></path>
                    <path d="M200.004,273.738c-9.086,0-16.465,7.371-16.465,16.462s7.379,16.465,16.465,16.465c9.094,0,16.457-7.374,16.457-16.465 S209.098,273.738,200.004,273.738z"></path>
                  </svg>
                  Help
                </button>
              </div>
            </div>
          </div>

          <div ref={this.mainContentRef} role="main" className="main-content-container resizable-content">
              
              {/* Input - Sticky */}
              <div className="main-input-container sticky-container">
                <FormTextarea 
                  onSvgChange={this.handleSvgRawChange} 
                  rows="7" 
                  label="SVG Raw Code"
                  svgRawCode={this.state.svgRawCode}
                  onUndo={this.handleUndo}
                  onRedo={this.handleRedo}
                  onReset={this.handleReset}
                  canUndo={this.state.historyIndex > 0}
                  canRedo={this.state.historyIndex < this.state.history.length - 1}
                  canReset={!!this.state.originalSvgCode && this.state.svgRawCode !== this.state.originalSvgCode}
                ></FormTextarea>
              </div>

              {/* Encoding Options Container */}
              <div id="encoding_options" className="encoding-options-container">
                {/* Cropped SVG - First and Full Width */}
                <DumbTextarea id="svgRawCodeCropped" className="w-full" label="Cropped SVG" rows="4" content={this.state.svgRawCodeCropped} onApply={this.handleApply}>Removed blank space from margins</DumbTextarea>

              {/* Fixed Dimensions Component */}
              <FixedDimensions 
                svg={this.state.svgRawCodeCropped || this.state.svgRawCode} 
                onChange={this.handleFixedDimensionsChange}
                result={this.state.svgRawCodeFixedDims}
                onApply={this.handleApply}
              />

              {/* Alterations Accordion - First Group */}
              <Accordion title="Alterations" defaultOpen={true}>
                <div className="flex flex-wrap gap-2">
                  {/* One-Liner */}
                  <DumbTextarea id="svgRawCodeOneLine" className="flex-1 min-w-[300px]" label="One-liner" rows="2" content={this.state.svgRawCodeOneLine} onApply={this.handleApply}>Removed newlines and extra whitespace</DumbTextarea>

                  {/* Single Quotes */}
                  <DumbTextarea id="svgRawSingleQuotes" className="flex-1 min-w-[300px]" label="Single-Quotes" rows="2" content={this.state.svgRawSingleQuotes} onApply={this.handleApply}>Convert all quotes to singles</DumbTextarea>

                  {/* Double Quotes */}
                  <DumbTextarea id="svgRawDoubleQuotes" className="flex-1 min-w-[300px]" label="Double-Quotes" rows="2" content={this.state.svgRawDoubleQuotes} onApply={this.handleApply}>Convert all quotes to doubles</DumbTextarea>

                  {/* No Colour */}
                  <DumbTextarea id="svgRawCodeNoColour" className="flex-1 min-w-[300px]" label="No Colour" rows="2" content={this.state.svgRawCodeNoColour} onApply={this.handleApply}>Removed All Fills and Strokes</DumbTextarea>

                  {/* No Transforms */}
                  <DumbTextarea id="svgRawCodeNoTransforms" className="flex-1 min-w-[300px]" label="No Transforms" rows="2" content={this.state.svgRawCodeNoTransforms} onApply={this.handleApply}>Removed All Transforms</DumbTextarea>

                  {/* No Groups */}
                  <DumbTextarea id="svgRawCodeNoGroups" className="flex-1 min-w-[300px]" label="No Groups" rows="2" content={this.state.svgRawCodeNoGroups} onApply={this.handleApply}>Removed All Groups</DumbTextarea>

                  {/* No Inline CSS */}
                  <DumbTextarea id="svgRawCodeNoInlineCSS" className="flex-1 min-w-[300px]" label="No Inline CSS" rows="2" content={this.state.svgRawCodeNoInlineCSS} onApply={this.handleApply}>Removed All Style Attributes</DumbTextarea>

                  {/* No IDs */}
                  <DumbTextarea id="svgRawCodeNoIDs" className="flex-1 min-w-[300px]" label="No IDs" rows="2" content={this.state.svgRawCodeNoIDs} onApply={this.handleApply}>Removed All ID Attributes</DumbTextarea>

                  {/* No Classes */}
                  <DumbTextarea id="svgRawCodeNoClasses" className="flex-1 min-w-[300px]" label="No Classes" rows="2" content={this.state.svgRawCodeNoClasses} onApply={this.handleApply}>Removed All Class Attributes</DumbTextarea>

                  {/* No CSS Properties (all) */}
                  <DumbTextarea id="svgRawCodeNoCSSProps" className="flex-1 min-w-[300px]" label="No CSS Properties" rows="2" content={this.state.svgRawCodeNoCSSProps} onApply={this.handleApply}>Removed All IDs, Inline Styles, and Classes</DumbTextarea>

                  
                </div>
              </Accordion>

              {/* URL-Encoding Accordion */}
              <Accordion title="URL-Encoding">
                <div className="flex flex-wrap gap-2">
                  {/* URL Encoding */}
                  <DumbTextarea id="svgUrlregexEncoded" className="flex-1 min-w-[300px]" label="URL-Encoded" rows="3" content={this.state.svgUrlregexEncoded} onApply={this.handleApply}>Properly encoded for URLs</DumbTextarea>

                  {/* CSS Inline URL-Encoded */}
                  <DumbTextarea id="svgCSSReadyInline" className="flex-1 min-w-[300px]" label="URL-Encoded CSS" rows="3" content={this.state.svgCSSReadyInline} onApply={this.handleApply}>background-image:url()</DumbTextarea>

                  {/* HTML Image URL-Encoded */}
                  <DumbTextarea id="svgHTMLimg" className="flex-1 min-w-[300px]" label="URL-Encoded <img>" rows="3" content={this.state.svgHTMLimg} onApply={this.handleApply}> &#60;img src="" &#62; </DumbTextarea>

                  {/* HTML Object URL-Encoded */}
                  <DumbTextarea id="svgHTMLobject" className="flex-1 min-w-[300px]" label="URL-Encoded <object>" rows="3" content={this.state.svgHTMLobject} onApply={this.handleApply}> &#60;object type="" data="" &#62; </DumbTextarea>
                </div>
              </Accordion>

              {/* Base64 Encoded Accordion */}
              <Accordion title="Base64 Encoded">
                <div className="flex flex-wrap gap-2">
                  {/* Base64 Encoded */}
                  <DumbTextarea id="svgBase64Encoded" className="flex-1 min-w-[300px]" label="Base64 Encoded" rows="3" content={this.state.svgBase64Encoded} onApply={this.handleApply}>Single-quotes and Whitespace removed</DumbTextarea>

                  {/* CSS Inline Base64 */}
                  <DumbTextarea id="svgCSSReadyInlineB64" className="flex-1 min-w-[300px]" label="Base64 Encoded CSS" rows="3" content={this.state.svgCSSReadyInlineB64} onApply={this.handleApply}>background-image:url()</DumbTextarea>

                  {/* HTML Image Base64-Encoded */}
                  <DumbTextarea id="svgHTMLimgB64" className="flex-1 min-w-[300px]" label="Base64 Encoded <img>" rows="3" content={this.state.svgHTMLimgB64} onApply={this.handleApply}> &#60;img src="" &#62; </DumbTextarea>
                  
                  {/* HTML Object Base64-Encoded */}
                  <DumbTextarea id="svgHTMLobjectB64" className="flex-1 min-w-[300px]" label="Base64 Encoded <object>" rows="3" content={this.state.svgHTMLobjectB64} onApply={this.handleApply}> &#60;object type="" data="" &#62; </DumbTextarea>
                </div>
              </Accordion>

              {/* Other Encodings Accordion */}
              <Accordion title="Other Encodings">
                <div className="flex flex-wrap gap-2">
                  {/* Encode using encodeURI() */}
                  <DumbTextarea id="svgEncodedUri" className="flex-1 min-w-[300px]" label="Encode URI" rows="3" content={this.state.svgEncodedUri} onApply={this.handleApply}>encodeURI(svg)</DumbTextarea>

                  {/* Encode using encodeURIComponent() */}
                  <DumbTextarea id="svgUrlComponentEncoded" className="flex-1 min-w-[300px]" label="Encode-URI Component" rows="3" content={this.state.svgUrlComponentEncoded} onApply={this.handleApply}>encodeURIComponent(svg)</DumbTextarea>
                </div>
              </Accordion>

              </div>
          </div>

          <div ref={this.previewContainerRef} className="preview-container w-full lg:w-1/5 p-4 flex flex-col gap-4 resizable-sidebar" >
              <button 
                ref={this.resizeHandleRef}
                className="resize-handle horizontal"
                onMouseDown={this.handleResizeStart}
              >
                <span className="sr-only">Drag to resize</span>
              </button>
              <div className="preview-content sticky top-0 flex flex-col gap-2">
                  <h3 className="preview-title mb-2 text-md font-medium">SVG Preview</h3>
                  <SvgImage className="preview-image w-full h-40 checkered overflow-scroll rounded p-0 border">{this.state.svgRawCode}</SvgImage>
                  
                  {/* Cumulative Alterations */}
                  <CumulativeAlterations
                    svg={this.state.svgRawCode}
                    onApply={this.handleApply}
                    removeColour={removeColour}
                    removeTransforms={removeTransforms}
                    removeGroups={removeGroups}
                    removeInlineCSS={removeInlineCSS}
                    removeIDs={removeIDs}
                    removeClasses={removeClasses}
                    removeCSSProperties={removeCSSProperties}
                    removeNewlines={removeNewlines}
                    removeWhitespace={removeWhitespace}
                    doublesToSingles={doublesToSingles}
                    singlesToDoubles={singlesToDoubles}
                  />
              </div>
          </div>
        </div>


        <footer id="footer" className="footer">
          <a href="https://github.com/IORoot/SVGconverter">Written by Andy Pearson (IORoot) 2022.</a> | New Version by  <a href="https://satoshisea.io/" target="_blank" rel="noopener noreferrer"> SatoshiSea</a> [2026].
        </footer>


      </main>
    );
  }
}

export default IndexPage
