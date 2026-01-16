import * as React from 'react'

class Accordion extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isOpen: props.defaultOpen || false
    };
    this.toggle = this.toggle.bind(this);
  }

  toggle() {
    this.setState({ isOpen: !this.state.isOpen });
  }

  render() {
    const { title, children, defaultOpen } = this.props;
    const { isOpen } = this.state;

    return (
      <div className="border border-border-color rounded-lg overflow-hidden">
        <button
          className="w-full px-3 py-2 text-left focus:outline-none flex items-center justify-between"
          onClick={this.toggle}
          aria-expanded={isOpen}
        >
          <h3 className="text-xl font-semibold text-blue-900">{title}</h3>
          <svg
            className={`w-5 h-5 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {isOpen && (
          <div className="p-3 bg-bgcolor">
            {children}
          </div>
        )}
      </div>
    );
  }
}

export default Accordion

