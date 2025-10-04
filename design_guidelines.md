# Design Guidelines: YouTube Urdu Caption Generator

## Design Approach
**Selected System**: Material Design 3  
**Justification**: This video processing tool requires clear visual feedback, strong component hierarchy, and intuitive controls. Material Design excels at data-rich applications with interactive elements and provides excellent patterns for media players and form controls.

**Key Design Principles**:
- Clarity over decoration - every element serves a functional purpose
- Progressive disclosure - show options as users need them
- Immediate visual feedback for all actions
- RTL-ready for Urdu text support

## Core Design Elements

### A. Color Palette

**Dark Mode** (Primary):
- Background: 220 20% 12%
- Surface: 220 18% 18%
- Surface Elevated: 220 16% 22%
- Primary: 200 95% 55% (bright cyan for action elements)
- Primary Variant: 200 90% 45%
- Success: 142 70% 45% (for download/complete states)
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 70%
- Border: 220 15% 30%

**Light Mode**:
- Background: 220 15% 97%
- Surface: 0 0% 100%
- Primary: 200 90% 40%
- Text Primary: 220 20% 15%

### B. Typography
**Font Stack**: 
- Primary: 'Inter' (Latin/UI elements) via Google Fonts
- Urdu: 'Noto Nastaliq Urdu' (caption display) via Google Fonts
- Monospace: 'JetBrains Mono' (video timestamps)

**Scale**:
- H1: 2.5rem/700 (page title)
- H2: 1.75rem/600 (section headers)
- Body: 1rem/400 (general text)
- Caption: 0.875rem/400 (helper text)
- Video Captions: 1.5rem-2.5rem/700 (user configurable)

### C. Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Consistent padding: p-6 for cards, p-4 for controls
- Gap spacing: gap-4 for form elements, gap-6 for sections
- Margin: mt-8 between major sections, mt-4 between related groups

**Grid Structure**:
- Container: max-w-7xl mx-auto px-6
- Two-column layout on desktop: 60% video area / 40% controls
- Single column on mobile with video full-width

## Component Library

### D. Core Components

**Header**:
- Fixed top navigation with app branding
- Height: h-16, backdrop-blur-md bg-surface/90
- Contains: Logo + title on left, language toggle on right

**Video Input Section**:
- Large, prominent input field with YouTube URL validation
- Input height: h-14 with rounded-lg borders
- Paste icon on left, clear button on right
- Live validation feedback with color coding
- "Fetch Video" primary button (w-full on mobile, w-auto on desktop)

**Video Player Area**:
- Aspect ratio 16:9 maintained with rounded-xl overflow
- Embedded video player with custom caption overlay
- Caption overlay: absolute positioning with backdrop-blur-sm bg-black/40
- Caption text: customizable size, positioned bottom-center by default
- Player controls: integrated Material Design playback controls

**Caption Customization Panel**:
- Collapsible card with rounded-lg border
- Sections: Font Size, Position, Color, Background
- Sliders for size (24-64px range) with live preview
- Position selector: 9-grid visual selector (top/middle/bottom × left/center/right)
- Color pickers with preset swatches and custom input
- Background opacity slider (0-100%)
- Real-time preview of all changes on video

**Translation Options**:
- Checkbox: "Use original timestamps"
- Checkbox: "Auto-sync with speech pauses"
- Dropdown: Translation service selection (if multiple)
- Progress indicator during translation

**Download Section**:
- Large "Download MP4 with Urdu Captions" button
- Format options: Quality selector (1080p/720p/480p)
- File name input with default generated name
- Progress bar during rendering
- Success state with download link

### E. Animations
**Sparingly Used**:
- Smooth video player fade-in (300ms)
- Caption appearance with subtle slide-up (200ms)
- Button state transitions (150ms)
- Progress bars with smooth fill animation
- Success checkmark animation on download complete

## Images

**Hero Section**: No traditional hero - this is a utility app
**Video Thumbnails**: Display YouTube thumbnail after URL validation as visual confirmation
**Placeholder States**: Use subtle illustrations for empty states (no video loaded, no captions generated)
**Icons**: Use Material Icons via CDN for all UI elements (play, pause, download, settings, etc.)

## Accessibility & RTL Support
- All text inputs support RTL for Urdu
- Caption overlay automatically aligns right-to-left
- Keyboard navigation for all controls
- ARIA labels for screen readers
- High contrast modes maintained
- Focus indicators on all interactive elements

## Layout Specifics
**Desktop** (lg:):
- Split view: Video player (left 60%) + Controls panel (right 40%)
- Fixed control panel height with internal scroll

**Tablet** (md:):
- Stacked layout with video full-width
- Controls panel below as expandable sections

**Mobile**:
- Single column, video full-width
- Collapsible control sections with accordion pattern
- Sticky download button at bottom

## Critical UX Patterns
- Progressive workflow: Input URL → Preview Video → Customize → Download
- Clear state indicators: Loading, Processing, Ready, Error
- Non-blocking operations where possible
- Optimistic UI updates for immediate feedback
- Undo capability for caption customizations