import * as React from 'react'

class CumulativeAlterations extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      noColour: false,
      noTransforms: false,
      noGroups: false,
      noInlineCSS: false,
      noIDs: false,
      noClasses: false,
      noCSSProps: false,
      oneLine: false,
      singleQuotes: false,
      doubleQuotes: false
    };
    this.handleCheckboxChange = this.handleCheckboxChange.bind(this);
    this.handleApply = this.handleApply.bind(this);
  }

  handleCheckboxChange(event) {
    const { name, checked } = event.target;
    this.setState({ [name]: checked });
  }

  handleApply() {
    if (!this.props.svg) return;

    let result = this.props.svg;

    // Apply alterations in order (order matters for some)
    if (this.state.noColour) {
      result = this.props.removeColour(result);
    }
    if (this.state.noTransforms) {
      result = this.props.removeTransforms(result);
    }
    if (this.state.noGroups) {
      result = this.props.removeGroups(result);
    }
    if (this.state.noInlineCSS) {
      result = this.props.removeInlineCSS(result);
    }
    if (this.state.noIDs) {
      result = this.props.removeIDs(result);
    }
    if (this.state.noClasses) {
      result = this.props.removeClasses(result);
    }
    if (this.state.noCSSProps) {
      result = this.props.removeCSSProperties(result);
    }
    if (this.state.oneLine) {
      result = this.props.removeNewlines(this.props.removeWhitespace(result));
    }
    if (this.state.singleQuotes) {
      result = this.props.doublesToSingles(result);
    }
    if (this.state.doubleQuotes) {
      result = this.props.singlesToDoubles(result);
    }

    this.props.onApply(result);
  }

  render() {
    return (
      <div className="modification-block">
        <label className="modification-label mb-3">Cumulative Alterations</label>
        
        <div className="cumulative-alterations-list">
          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noColour"
              checked={this.state.noColour}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove Colour</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noTransforms"
              checked={this.state.noTransforms}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove Transforms</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noGroups"
              checked={this.state.noGroups}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove Groups</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noInlineCSS"
              checked={this.state.noInlineCSS}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove Inline CSS</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noIDs"
              checked={this.state.noIDs}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove IDs</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noClasses"
              checked={this.state.noClasses}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove Classes</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="noCSSProps"
              checked={this.state.noCSSProps}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Remove All CSS Props</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="oneLine"
              checked={this.state.oneLine}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>One Line</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="singleQuotes"
              checked={this.state.singleQuotes}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Single Quotes</span>
          </label>

          <label className="flex items-center text-xs">
            <input
              type="checkbox"
              name="doubleQuotes"
              checked={this.state.doubleQuotes}
              onChange={this.handleCheckboxChange}
              className="mr-2"
            />
            <span>Double Quotes</span>
          </label>
        </div>

        <button
          onClick={this.handleApply}
          className="w-full action-button action-button-apply"
          disabled={!this.props.svg}
        ><svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>
          Apply Selected
        </button>
      </div>
    );
  }
}

export default CumulativeAlterations

