
<div id="top"></div>

<div align="center">


<img src="https://svg-rewriter.sachinraja.workers.dev/?url=https%3A%2F%2Fcdn.jsdelivr.net%2Fnpm%2F%40mdi%2Fsvg%406.7.96%2Fsvg%2Fsvg.svg&fill=%23FCD34D&width=200px&height=200px" style="width:200px;"/>

<h3 align="center">SVGEncoder.com Website</h3>

<p align="center">
Convert your SVG to common encodings for CSS & HTML with advanced manipulation tools.
</p>    
</div>

##  1. <a name='table-of-contents'></a>Table of Contents

1. [Table of Contents](#1-table-of-contents)
2. [About The Project](#2-about-the-project)
   1. [Built With](#21-built-with)
   2. [Installation](#22-installation)
3. [Usage](#3-usage)
   1. [Encoding Formats](#31-encoding-formats)
   2. [SVG Alterations](#32-svg-alterations)
   3. [Advanced Features](#33-advanced-features)
   4. [User Interface Features](#34-user-interface-features)
4. [Customising](#4-customising)
5. [Troubleshooting](#5-troubleshooting)
6. [Contributing](#6-contributing)
7. [License](#7-license)
8. [Contact](#8-contact)
9. [Changelog](#9-changelog)


##  2. <a name='about-the-project'></a>About The Project

[SVGEncode.com](https://SVGEncode.com)

A comprehensive SVG encoding and manipulation tool built with React and Gatsby. Originally inspired by [yoksel's URL encoder](https://yoksel.github.io/url-encoder/), this project has evolved into a full-featured SVG processing application with support for multiple encoding formats, advanced alterations, and a modern user interface.

**Key Features:**
- Multiple encoding formats (URL-encoded, Base64, JavaScript encodings)
- Extensive SVG manipulation tools
- Live SVG preview
- Dark mode support
- Resizable interface
- Undo/Redo functionality
- Copy and download capabilities

### Screenshots

#### Desktop View (Light Mode)
![Desktop Light Mode](screenshots/desktop-light-mode.png)
*Full desktop interface showing the three-column layout with sidebar, main content area, and preview panel*

#### Desktop View with Content
![Desktop with Content](screenshots/desktop-with-content.png)
*Application in action with SVG code processed, showing all features including alterations, encodings, and live preview*

#### Desktop View (Dark Mode)
![Desktop Dark Mode](screenshots/desktop-dark-mode.png)
*Dark mode interface with smart color system automatically adjusting all UI elements*

#### Mobile/Tablet View (Responsive)
![Mobile View](screenshots/mobile-view.png)
*Responsive design showing the sidebar transformed into a horizontal top header bar on screens below 989px width*

<p align="right">(<a href="#top">back to top</a>)</p>


###  2.1. <a name='built-with'></a>Built With

This project was built with the following frameworks, technologies and software.

- [Gatsby](https://www.gatsbyjs.com/) v5.14.2 - Static site generator
- [React](https://react.dev/) v18.3.1 - UI library
- [Tailwind CSS](https://tailwindcss.com/) v3.4.14 - Utility-first CSS framework
- [React Helmet](https://github.com/nfl/react-helmet) - Document head management
- [Mixpanel](https://mixpanel.com/) - Analytics

<p align="right">(<a href="#top">back to top</a>)</p>


###  2.2. <a name='installation'></a>Installation

These are the steps to get up and running.

1. Clone the repo 
    ```sh
    git clone https://github.com/IORoot/SVGencode
    ```
2. Install dependencies
    ```sh
    npm install
    ```
3. Run development server
    ```sh
    npm run develop
    ```
    or
    ```sh
    gatsby clean && gatsby develop
    ```
4. Build for production
    ```sh
    npm run build
    ```

<p align="right">(<a href="#top">back to top</a>)</p>


##  3. <a name='usage'></a>Usage

###  3.1. <a name='encoding-formats'></a>Encoding Formats

The application supports multiple encoding formats for different use cases:

#### URL-Encoded Formats
- **URL-Encoded** - Properly encoded for URLs (quotes and spaces excluded)
- **URL-Encoded CSS** - Ready for `background-image: url()` in CSS
- **URL-Encoded `<img>` Tag** - Formatted for HTML `<img src="">` tags
- **URL-Encoded `<object>` Tag** - Formatted for HTML `<object>` tags

#### Base64-Encoded Formats
- **Base64 Encoded** - Base64 string (quotes and spaces removed)
- **Base64 Encoded CSS** - Ready for `background-image: url()` in CSS
- **Base64 Encoded `<img>` Tag** - Formatted for HTML `<img src="">` tags
- **Base64 Encoded `<object>` Tag** - Formatted for HTML `<object>` tags

#### JavaScript Encoding Methods
- **Encode URI** - Using JavaScript's `encodeURI()` function
- **Encode URI Component** - Using JavaScript's `encodeURIComponent()` function

###  3.2. <a name='svg-alterations'></a>SVG Alterations

Comprehensive tools for manipulating SVG code:

#### Basic Alterations
- **One-liner** - Removes all newlines and extra whitespace
- **Single-Quotes** - Converts all double-quotes to single-quotes
- **Double-Quotes** - Converts all single-quotes to double-quotes

#### Attribute Removal
- **No Colour** - Removes color-related attributes:
    - `fill=""`
    - `fill-rule=""`
    - `stroke=""`
    - `stroke-width=""`
- **No Transforms** - Removes all `transform=""` attributes
- **No Groups** - Removes all `<g>` and `</g>` group tags
- **No Inline CSS** - Removes all `style=""` attributes
- **No IDs** - Removes all `id=""` attributes
- **No Classes** - Removes all `class=""` attributes
- **No CSS Properties** - Removes all IDs, inline styles, and classes (combined)

###  3.3. <a name='advanced-features'></a>Advanced Features

#### Cropped SVG
**Integrated SVG Crop Script**: Automatically removes blank space from margins by calculating the bounding box of all visible elements and updating the `viewBox` attribute accordingly. This feature:
- Analyzes all visible SVG elements (excluding defs, groups, and hidden elements)
- Calculates the precise bounding box including stroke widths
- Updates the `viewBox` to crop out empty margins
- Preserves the original SVG structure and attributes
- Handles complex SVGs with multiple layers and groups

#### Fixed Dimensions
**Advanced Resize Component**: Resize your SVG with custom width and height inputs while maintaining aspect ratio. This integrated component features:
- **Width and Height Inputs**: Number inputs with increment/decrement controls
- **Viewport X and Y Offset Controls**: Adjust the viewBox origin coordinates
- **Aspect Ratio Lock**: Toggle to maintain proportions when resizing
- **Inline Dimension Attributes Toggle**: Choose whether to add width/height attributes to the SVG element
- **Real-time Preview**: See changes instantly in the preview panel
- **Smart Initialization**: Automatically detects and populates dimensions from existing SVG attributes

#### Cumulative Alterations
**Checkbox-Based Multi-Alteration System**: Apply multiple alterations simultaneously from the preview sidebar. This feature:
- **Checkbox Interface**: Located in the preview sidebar, allows selecting multiple alterations
- **Available Options**: 
  - Remove Newlines
  - Remove Whitespace
  - Single Quotes
  - Double Quotes
  - Remove Colour
  - Remove Transforms
  - Remove Groups
  - Remove Inline CSS
  - Remove IDs
  - Remove Classes
  - Remove CSS Properties
- **Live Preview**: See the combined result before applying
- **One-Click Apply**: Apply all selected alterations to the main textarea at once
- **Persistent Selection**: Checkbox states maintained during editing session

###  3.4. <a name='user-interface-features'></a>User Interface Features

#### Main Textarea with Advanced Controls
The main input area features a comprehensive set of editing tools:

- **Sticky Header**: The main textarea header stays fixed at the top while scrolling, ensuring quick access to controls
- **History Controls (Undo/Redo)**: 
  - Full editing history tracking
  - Undo button (enabled when history exists)
  - Redo button (enabled when forward history exists)
  - Keyboard shortcuts supported
- **Reset Button**: Restores the original pasted SVG code (only enabled when changes have been made)
- **Copy Button**: Copies the current SVG code to clipboard
- **Download Button**: Downloads the SVG as a `.svg` file
- **Real-time Processing**: All alterations and encodings update automatically as you type

#### Output Textareas with Action Buttons
Every output textarea (encoding formats, alterations) includes:

- **Apply Button** (Blue): Applies the modification to the main textarea, replacing the current content
- **Copy Button** (Grey): Copies the output code to clipboard
- **Download Button** (Green): Downloads the output as a `.svg` file (for SVG outputs) or `.txt` file (for encoded outputs)
- **Visual Feedback**: Buttons show hover states and disabled states appropriately

#### SVG Preview Sidebar
**Live Rendering Panel** with advanced features:

- **Live SVG Rendering**: Real-time preview of the current SVG code
- **Checkered Background**: Transparent areas shown with a checkered pattern for better visualization
- **Scrollable Area**: Preview content scrolls independently
- **Sticky Positioning**: Preview content stays visible while scrolling the main content
- **Resizable Container** (Desktop only, 1024px+):
  - Drag the left border to resize the preview panel
  - Width preference saved in localStorage
  - Minimum width: 200px, Maximum: 60% of container
  - Main content automatically adjusts to fill remaining space
  - Visual resize handle appears on hover

#### Accordion UI Organization
**Grouped Modification Sections** for better organization:

- **Collapsible Sections**: All modification groups use accordion-style UI
- **Organized by Category**:
  - **Alterations**: Basic SVG modifications (One-liner, Quotes, Attribute removals)
  - **URL-Encoding**: All URL-encoded format outputs
  - **Base64 Encoded**: All Base64 format outputs
  - **Other Encodings**: JavaScript encoding methods
- **Default States**: Some sections open by default, others collapsed
- **Smooth Animations**: Accordion expand/collapse with smooth transitions
- **Visual Indicators**: Clear section headers with expand/collapse icons

#### Responsive Design System
**Adaptive Layout** that transforms based on screen size:

- **Desktop Layout** (989px and above):
  - Three-column layout: Sidebar (left) → Main Content (center) → Preview (right)
  - Full sidebar with logo, description, and menu
  - Resizable preview container
  - All features available
  
- **Mobile/Tablet Layout** (below 989px):
  - **Sidebar → Top Header Transformation**: The left sidebar converts to a horizontal top header bar
  - Compact header with:
    - Smaller logo (40px instead of 80px)
    - Title and description (description hidden on very small screens)
    - Help button (icon only)
    - Dark mode toggle
    - Social links (GitHub, SatoshiSea)
  - Single column layout: Header (top) → Main Content → Preview (bottom)
  - Preview container takes full width
  - Resize functionality disabled (not needed on mobile)
  - Optimized spacing and padding for touch interfaces

#### Dark Mode & Smart Color System
**Intelligent Theming** with automatic color adaptation:

- **Dark Mode Toggle**: 
  - Located in sidebar/header menu
  - Toggle switch with smooth animation
  - Preference saved in localStorage
  - Persists across sessions
  
- **Smart Color System**:
  - **CSS Variable-Based**: All colors use CSS custom properties for easy theming
  - **Automatic Dark Mode Colors**: When dark mode is enabled, all colors automatically adjust:
    - Background colors switch to dark variants
    - Text colors invert for readability
    - Border colors adapt
    - Scrollbar colors change
    - Button colors maintain contrast
  - **Accent Color System**: Dynamic accent colors that adapt to light/dark mode
    - Primary actions use blue accent
    - Success actions use green
    - Danger actions use red
    - Secondary actions use grey
  - **Color Mixing**: Uses CSS `color-mix()` for smooth color transitions
  - **Hover States**: All interactive elements have hover color variations
  - **Border Colors**: Automatically calculated from base colors for consistency

#### Help Dialog System
**Interactive Documentation** accessible from multiple locations:

- **Help Button**: Available in sidebar (desktop) and header (mobile)
- **Modal Dialog**: Opens a comprehensive help guide with:
  - Feature descriptions
  - Button explanations
  - Usage instructions
  - Keyboard shortcuts (if applicable)
- **Easy Access**: Click help icon from anywhere in the interface
- **Close Options**: Click outside dialog or use close button

#### Sticky Positioning Features
**Enhanced Navigation** with sticky elements:

- **Sticky Main Textarea Header**: 
  - Stays at top while scrolling main content
  - Always accessible for quick actions
  - Includes shadow for visual separation
  
- **Sticky Preview Content**:
  - Preview panel content stays visible
  - SVG preview always accessible
  - Cumulative alterations panel always visible
  
- **Sticky Sidebar** (Desktop):
  - Entire sidebar stays fixed on scroll
  - Logo, description, and menu always accessible

#### Custom Scrollbar System
**Cross-Browser Compatible** scrollbars:

- **Automatic Styling**: All scrollable areas get custom scrollbars
- **Dark Mode Support**: Scrollbar colors adapt to theme
- **Smooth Transitions**: Hover and active states with smooth color transitions
- **Consistent Design**: Matches overall application theme

<p align="right">(<a href="#top">back to top</a>)</p>


##  4. <a name='customising'></a>Customising

The application uses CSS variables for easy theming. Key variables can be customized in `src/styles/global.css`:

- Color scheme variables (`--maincolor`, `--blue`, `--green`, etc.)
- Background colors (`--bgcolor`, `--bgcolor2`, `--sec-bgcolor`)
- Text colors (`--text-color`, `--text-secondary`, etc.)
- Border radius (`--border-radius`)
- Spacing system (`--spacing-1` through `--spacing-4`)

Dark mode colors are automatically adjusted when the dark mode toggle is enabled.

<p align="right">(<a href="#top">back to top</a>)</p>


##  5. <a name='troubleshooting'></a>Troubleshooting

### Common Issues

**SVG Preview not showing?**
- Check that your SVG code is valid XML
- Ensure the SVG has proper opening and closing tags
- Verify that the SVG code is properly formatted

**Encoding not working?**
- Make sure you've pasted valid SVG code first
- Check browser console for any JavaScript errors
- Try refreshing the page

**Dark mode not persisting?**
- Check browser localStorage permissions
- Clear browser cache and try again

**Resize handle not visible?**
- Resize functionality is only available on desktop (screens wider than 1024px)
- Hover over the left border of the preview container to see the resize handle

<p align="right">(<a href="#top">back to top</a>)</p>


##  6. <a name='contributing'></a>Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue.
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#top">back to top</a>)</p>



##  7. <a name='license'></a>License

Distributed under the MIT License.

MIT License

Copyright (c) 2022 Andy Pearson

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated associated files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<p align="right">(<a href="#top">back to top</a>)</p>



##  8. <a name='contact'></a>Contact

**Original Author:** [Andy Pearson (IORoot)](https://github.com/IORoot)

**Current Maintainer:** [SatoshiSea](https://satoshisea.io/)

Project Link: [https://github.com/IORoot/SVGencode](https://github.com/IORoot/SVGencode)

<p align="right">(<a href="#top">back to top</a>)</p>

##  9. <a name='changelog'></a>Changelog

### v2.0.0 (2026) - Major Update by SatoshiSea
- ✨ Added dark mode toggle with localStorage persistence
- ✨ Implemented SVG cropping feature (automatic blank space removal)
- ✨ Added Fixed Dimensions component with aspect ratio control
- ✨ Created Cumulative Alterations feature (combine multiple alterations)
- ✨ Added live SVG preview with checkered background
- ✨ Implemented Undo/Redo functionality with history tracking
- ✨ Added Reset button to restore original code
- ✨ Enhanced UI with resizable preview container (desktop)
- ✨ Added Help dialog with feature documentation
- ✨ Improved responsive design for mobile devices
- ✨ Added Copy and Download buttons for all outputs
- ✨ Enhanced alterations: No Inline CSS, No IDs, No Classes, No CSS Properties
- 🎨 Complete UI redesign with Tailwind CSS
- 🎨 Custom scrollbar system
- 🎨 Improved accessibility and keyboard navigation
- 🔧 Migrated to React class components with state management
- 🔧 Added Mixpanel analytics integration
- 📱 Mobile-responsive layout improvements

### v1.0.0 (2022) - Initial Release by IORoot
- 🎉 First version with basic encoding features
- Basic URL and Base64 encoding
- Simple SVG alterations (One-liner, Quotes, No Colour, No Transforms, No Groups)

<p align="right">(<a href="#top">back to top</a>)</p>
