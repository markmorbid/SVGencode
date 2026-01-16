import * as React from 'react'

class FixedDimensions extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      width: '',
      height: '',
      viewportX: '0',
      viewportY: '0',
      keepAspectRatio: true,
      inlineDimensions: true
    };
    this.handleWidthChange = this.handleWidthChange.bind(this);
    this.handleHeightChange = this.handleHeightChange.bind(this);
    this.handleViewportXChange = this.handleViewportXChange.bind(this);
    this.handleViewportYChange = this.handleViewportYChange.bind(this);
    this.handleAspectRatioChange = this.handleAspectRatioChange.bind(this);
    this.handleInlineDimensionsChange = this.handleInlineDimensionsChange.bind(this);
  }

  componentDidMount() {
    this.initializeDimensions();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.svg !== this.props.svg) {
      this.initializeDimensions();
    }
  }

  initializeDimensions() {
    if (!this.props.svg) return;
    
    try {
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(this.props.svg, 'image/svg+xml');
      const svgElement = svgDoc.querySelector('svg');
      
      if (!svgElement) return;

      const viewBox = svgElement.getAttribute('viewBox');
      const width = svgElement.getAttribute('width');
      const height = svgElement.getAttribute('height');

      if (viewBox) {
        const [x, y, w, h] = viewBox.split(/\s+/).map(parseFloat);
        this.setState({
          width: w || '',
          height: h || '',
          viewportX: x || '0',
          viewportY: y || '0'
        });
      } else if (width && height) {
        this.setState({
          width: parseFloat(width) || '',
          height: parseFloat(height) || '',
          viewportX: '0',
          viewportY: '0'
        });
      }
    } catch (error) {
      console.error('Error initializing dimensions:', error);
    }
  }

  handleWidthChange(e) {
    const newWidth = e.target.value;
    this.setState({ width: newWidth });
    
    if (this.state.keepAspectRatio && this.state.width && this.state.height) {
      const aspectRatio = parseFloat(this.state.height) / parseFloat(this.state.width);
      const newHeight = parseFloat(newWidth) * aspectRatio;
      this.setState({ height: newHeight.toString() }, () => {
        this.updateSVG(newWidth, this.state.height);
      });
    } else {
      this.updateSVG(newWidth, this.state.height);
    }
  }

  handleHeightChange(e) {
    const newHeight = e.target.value;
    this.setState({ height: newHeight });
    
    if (this.state.keepAspectRatio && this.state.width && this.state.height) {
      const aspectRatio = parseFloat(this.state.width) / parseFloat(this.state.height);
      const newWidth = parseFloat(newHeight) * aspectRatio;
      this.setState({ width: newWidth.toString() }, () => {
        this.updateSVG(this.state.width, newHeight);
      });
    } else {
      this.updateSVG(this.state.width, newHeight);
    }
  }

  handleViewportXChange(e) {
    this.setState({ viewportX: e.target.value }, () => {
      this.updateSVG(this.state.width, this.state.height);
    });
  }

  handleViewportYChange(e) {
    this.setState({ viewportY: e.target.value }, () => {
      this.updateSVG(this.state.width, this.state.height);
    });
  }

  handleAspectRatioChange(e) {
    this.setState({ keepAspectRatio: e.target.checked });
  }

  handleInlineDimensionsChange(e) {
    this.setState({ inlineDimensions: e.target.checked }, () => {
      this.updateSVG(this.state.width, this.state.height);
    });
  }

  updateSVG(width, height) {
    if (!this.props.svg || !width || !height) {
      this.props.onChange(this.props.svg);
      return;
    }

    try {
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(this.props.svg, 'image/svg+xml');
      const svgElement = svgDoc.querySelector('svg');
      
      if (!svgElement) {
        this.props.onChange(this.props.svg);
        return;
      }

      // Get original viewBox
      const originalViewBox = svgElement.getAttribute('viewBox');
      let originalX = 0, originalY = 0, originalWidth = 0, originalHeight = 0;
      
      if (originalViewBox) {
        [originalX, originalY, originalWidth, originalHeight] = originalViewBox.split(/\s+/).map(parseFloat);
      } else {
        const w = svgElement.getAttribute('width');
        const h = svgElement.getAttribute('height');
        originalWidth = w ? parseFloat(w) : 0;
        originalHeight = h ? parseFloat(h) : 0;
      }

      if (originalWidth === 0 || originalHeight === 0) {
        this.props.onChange(this.props.svg);
        return;
      }

      const newWidth = parseFloat(width);
      const newHeight = parseFloat(height);
      const viewportX = parseFloat(this.state.viewportX) || 0;
      const viewportY = parseFloat(this.state.viewportY) || 0;

      // Calculate scale factors
      const scaleX = newWidth / originalWidth;
      const scaleY = newHeight / originalHeight;

      // Scale all paths and coordinates
      const scaleElement = (element) => {
        if (!element || !element.tagName) return;

        const tagName = element.tagName.toLowerCase();

        // Scale path data
        if (tagName === 'path' && element.getAttribute('d')) {
          const pathData = element.getAttribute('d');
          const scaledPath = this.scalePath(pathData, scaleX, scaleY);
          element.setAttribute('d', scaledPath);
        }

        // Scale coordinates for other elements
        if (tagName === 'rect') {
          const x = element.getAttribute('x');
          const y = element.getAttribute('y');
          const w = element.getAttribute('width');
          const h = element.getAttribute('height');
          if (x) element.setAttribute('x', parseFloat(x) * scaleX);
          if (y) element.setAttribute('y', parseFloat(y) * scaleY);
          if (w) element.setAttribute('width', parseFloat(w) * scaleX);
          if (h) element.setAttribute('height', parseFloat(h) * scaleY);
        }

        if (tagName === 'circle' || tagName === 'ellipse') {
          const cx = element.getAttribute('cx');
          const cy = element.getAttribute('cy');
          const r = element.getAttribute('r');
          const rx = element.getAttribute('rx');
          const ry = element.getAttribute('ry');
          if (cx) element.setAttribute('cx', parseFloat(cx) * scaleX);
          if (cy) element.setAttribute('cy', parseFloat(cy) * scaleY);
          if (r) {
            element.setAttribute('r', parseFloat(r) * Math.min(scaleX, scaleY));
          }
          if (rx) element.setAttribute('rx', parseFloat(rx) * scaleX);
          if (ry) element.setAttribute('ry', parseFloat(ry) * scaleY);
        }

        if (tagName === 'line') {
          const x1 = element.getAttribute('x1');
          const y1 = element.getAttribute('y1');
          const x2 = element.getAttribute('x2');
          const y2 = element.getAttribute('y2');
          if (x1) element.setAttribute('x1', parseFloat(x1) * scaleX);
          if (y1) element.setAttribute('y1', parseFloat(y1) * scaleY);
          if (x2) element.setAttribute('x2', parseFloat(x2) * scaleX);
          if (y2) element.setAttribute('y2', parseFloat(y2) * scaleY);
        }

        if (tagName === 'polyline' || tagName === 'polygon') {
          const points = element.getAttribute('points');
          if (points) {
            const scaledPoints = points.split(/[\s,]+/).map((val, idx) => {
              const num = parseFloat(val);
              if (isNaN(num)) return val;
              return idx % 2 === 0 ? num * scaleX : num * scaleY;
            }).join(' ');
            element.setAttribute('points', scaledPoints);
          }
        }

        // Recursively scale children
        Array.from(element.children).forEach(child => scaleElement(child));
      };

      // Scale all elements
      Array.from(svgElement.children).forEach(child => scaleElement(child));

      // Update viewBox
      svgElement.setAttribute('viewBox', `${viewportX} ${viewportY} ${newWidth} ${newHeight}`);

      // Update width and height attributes if enabled
      if (this.state.inlineDimensions) {
        svgElement.setAttribute('width', newWidth);
        svgElement.setAttribute('height', newHeight);
      } else {
        svgElement.removeAttribute('width');
        svgElement.removeAttribute('height');
      }

      const serializer = new XMLSerializer();
      const result = serializer.serializeToString(svgDoc);
      this.props.onChange(result);

    } catch (error) {
      console.error('Error updating SVG dimensions:', error);
      this.props.onChange(this.props.svg);
    }
  }

  scalePath(pathData, scaleX, scaleY) {
    // Parse and scale path data
    // Handles all SVG path commands
    const commands = pathData.match(/[MmLlHhVvCcSsQqTtAaZz][^MmLlHhVvCcSsQqTtAaZz]*/g) || [];
    
    return commands.map(cmdStr => {
      const command = cmdStr[0];
      const coords = cmdStr.slice(1).trim();
      const cmd = command.toUpperCase();
      
      if (cmd === 'Z') return command; // Close path - no coordinates
      
      const nums = coords.split(/[\s,]+/).filter(s => s).map(parseFloat);
      const scaled = nums.map((num, idx) => {
        if (isNaN(num)) return num;
        
        // Horizontal line - only scale X
        if (cmd === 'H') return num * scaleX;
        // Vertical line - only scale Y
        if (cmd === 'V') return num * scaleY;
        
        // Arc command - complex scaling
        if (cmd === 'A') {
          // Arc: rx ry x-axis-rotation large-arc-flag sweep-flag x y
          if (idx === 0) return num * scaleX; // rx
          if (idx === 1) return num * scaleY; // ry
          if (idx === 5) return num * scaleX; // x
          if (idx === 6) return num * scaleY; // y
          return num; // flags and rotation unchanged
        }
        
        // Cubic Bezier (C, c, S, s) - 6 numbers per command (x1 y1 x2 y2 x y)
        if (cmd === 'C' || cmd === 'S') {
          return idx % 2 === 0 ? num * scaleX : num * scaleY;
        }
        
        // Quadratic Bezier (Q, q, T, t) - 4 numbers per command (x1 y1 x y)
        if (cmd === 'Q' || cmd === 'T') {
          return idx % 2 === 0 ? num * scaleX : num * scaleY;
        }
        
        // All other commands (M, m, L, l) - x, y pairs
        return idx % 2 === 0 ? num * scaleX : num * scaleY;
      });
      
      return command + (scaled.length > 0 ? ' ' + scaled.join(' ') : '');
    }).join(' ');
  }

  handleApply() {
    if (this.props.onApply && this.props.result) {
      this.props.onApply(this.props.result);
    }
  }

  handleCopy() {
    if (this.props.result) {
      navigator.clipboard.writeText(this.props.result);
    }
  }

  render() {
    return (
      <div className="w-full modification-block">
        <h3 className="block font-medium mb-1 text-md">Fixed Safe Dimensions</h3>
        <p className="modification-description">Scaled SVG with fixed dimensions</p>
        <div className="settings-block grid grid-cols-2 gap-4 mb-4">
          <label className="col-span-2 mb-0 modification-label">Settings</label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1">Width</label>
              <div className="number-input-wrapper">
                <input
                  type="number"
                  value={this.state.width}
                  onChange={this.handleWidthChange}
                  className="w-full px-3 py-2 text-sm border rounded"
                  placeholder="Width"
                />
                <div className="number-input-controls">
                  <button type="button" className="number-input-btn number-input-plus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="Width"]');
                    if (input) {
                      input.stepUp();
                      this.handleWidthChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                  <button type="button" className="number-input-btn number-input-minus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="Width"]');
                    if (input) {
                      input.stepDown();
                      this.handleWidthChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/></svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-xs mb-1">Height</label>
              <div className="number-input-wrapper">
                <input
                  type="number"
                  value={this.state.height}
                  onChange={this.handleHeightChange}
                  className="w-full px-3 py-2 text-sm rounded"
                  placeholder="Height"
                />
                <div className="number-input-controls">
                  <button type="button" className="number-input-btn number-input-plus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="Height"]');
                    if (input) {
                      input.stepUp();
                      this.handleHeightChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                  <button type="button" className="number-input-btn number-input-minus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="Height"]');
                    if (input) {
                      input.stepDown();
                      this.handleHeightChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1">Viewport X</label>
              <div className="number-input-wrapper">
                <input
                  type="number"
                  value={this.state.viewportX}
                  onChange={this.handleViewportXChange}
                  className="w-full px-3 py-2 text-sm rounded"
                  placeholder="0"
                />
                <div className="number-input-controls">
                  <button type="button" className="number-input-btn number-input-plus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="0"]');
                    if (input && input.value === this.state.viewportX.toString()) {
                      input.stepUp();
                      this.handleViewportXChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                  <button type="button" className="number-input-btn number-input-minus" onClick={() => {
                    const input = document.querySelector('.number-input-wrapper input[placeholder="0"]');
                    if (input && input.value === this.state.viewportX.toString()) {
                      input.stepDown();
                      this.handleViewportXChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/></svg>
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-xs mb-1">Viewport Y</label>
              <div className="number-input-wrapper">
                <input
                  type="number"
                  value={this.state.viewportY}
                  onChange={this.handleViewportYChange}
                  className="w-full px-3 py-2 text-sm "
                  placeholder="0"
                />
                <div className="number-input-controls">
                  <button type="button" className="number-input-btn number-input-plus" onClick={() => {
                    const input = document.querySelectorAll('.number-input-wrapper input[placeholder="0"]')[1];
                    if (input && input.value === this.state.viewportY.toString()) {
                      input.stepUp();
                      this.handleViewportYChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                  <button type="button" className="number-input-btn number-input-minus" onClick={() => {
                    const input = document.querySelectorAll('.number-input-wrapper input[placeholder="0"]')[1];
                    if (input && input.value === this.state.viewportY.toString()) {
                      input.stepDown();
                      this.handleViewportYChange({ target: input });
                    }
                  }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={this.state.keepAspectRatio}
                onChange={this.handleAspectRatioChange}
                className="mr-2"
              />
              <span className="text-xs">Keep Aspect Ratio</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={this.state.inlineDimensions}
                onChange={this.handleInlineDimensionsChange}
                className="mr-2"
              />
              <span className="text-xs">Inline Width/Height</span>
            </label>
          </div>
        </div>
        <div className="modification-header">
          <label htmlFor="svgRawCodeFixedDims" className="modification-label">Fixed Dimensions Result</label>
          <div className="modification-actions">
            <button
              className="action-button action-button-apply"
              title="Apply to main textarea"
              onClick={this.handleApply.bind(this)}
              disabled={!this.props.result}
            >
              <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5"></path>
              </svg>
              Apply
            </button>
            <button
              className="action-button action-button-copy"
              title="Copy to clipboard"
              onClick={this.handleCopy.bind(this)}
              disabled={!this.props.result}
            >
              <svg className="action-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"></path>
              </svg>
              Copy
            </button>
          </div>
        </div>
        <textarea
          id="svgRawCodeFixedDims"
          rows="4"
          className="modification-textarea"
          placeholder="Generated"
          value={this.props.result || ''}
          readOnly
        />
      </div>
    );
  }
}

export default FixedDimensions

