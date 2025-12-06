/**
 * Improved Booking Flow Handler
 * Step-by-step booking with schedule validation
 */

const {
  getLocations,
  getLocationDetails,
  getClassesAtLocation,
  getDaysForClass,
  getTimeSlotsForClass,
  getClassAgeRange,
  formatTime
} = require('./class-schedules-full');

const {
  setMenu,
  setBookingData,
  getBookingData,
  clearBookingData,
  resetToMain
} = require('./conversation-state');

/**
 * Start booking flow
 */
function startBookingFlow(phoneNumber) {
  clearBookingData(phoneNumber);
  setBookingData(phoneNumber, 'type', 'new_booking');
  setMenu(phoneNumber, 'booking_location');
  
  return `📍 *Step 1: Choose Location*

Please select your preferred location:

🅰️ UE Square (Central)
   81 Clemenceau Ave, #02-12

🅱️ Dairy Farm (West)
   4 Dairy Farm Lane, #01-10

0️⃣ Back to Main Menu`;
}

/**
 * Handle location selection
 */
function handleLocationSelection(input, phoneNumber) {
  const locations = getLocations();
  let selectedLocation = null;
  
  const normalizedInput = input.toUpperCase();
  
  if (normalizedInput === 'A') {
    selectedLocation = 'UE Square';
  } else if (normalizedInput === 'B') {
    selectedLocation = 'Dairy Farm';
  }
  
  if (!selectedLocation) {
    return `Please select a valid location:
🅰️ UE Square
🅱️ Dairy Farm`;
  }
  
  setBookingData(phoneNumber, 'location', selectedLocation);
  setMenu(phoneNumber, 'booking_class');
  
  const classes = getClassesAtLocation(selectedLocation);
  let response = `✅ Location: *${selectedLocation}*\n\n`;
  response += `🏋️ *Step 2: Choose Class*\n\n`;
  response += `Available classes at ${selectedLocation}:\n\n`;
  
  classes.forEach((className, index) => {
    const ageRange = getClassAgeRange(selectedLocation, className);
    response += `${index + 1}️⃣ *${className}*\n   (${ageRange})\n\n`;
  });
  
  response += `0️⃣ Back to Main Menu`;
  
  return response;
}

/**
 * Handle class selection
 */
function handleClassSelection(input, phoneNumber) {
  const bookingData = getBookingData(phoneNumber);
  const location = bookingData.location;
  
  if (!location) {
    return 'Error: Please start from location selection.';
  }
  
  const classes = getClassesAtLocation(location);
  const classIndex = parseInt(input) - 1;
  
  if (isNaN(classIndex) || classIndex < 0 || classIndex >= classes.length) {
    return `Please select a valid class number (1-${classes.length})`;
  }
  
  const selectedClass = classes[classIndex];
  setBookingData(phoneNumber, 'class', selectedClass);
  setMenu(phoneNumber, 'booking_day');
  
  const days = getDaysForClass(location, selectedClass);
  let response = `✅ Class: *${selectedClass}*\n\n`;
  response += `📅 *Step 3: Choose Day*\n\n`;
  response += `${selectedClass} is available on:\n\n`;
  
  days.forEach((day, index) => {
    response += `${index + 1}️⃣ ${day}\n`;
  });
  
  response += `\n4️⃣ Back to Main Menu`;
  
  return response;
}

/**
 * Handle day selection
 */
function handleDaySelection(input, phoneNumber) {
  const bookingData = getBookingData(phoneNumber);
  const location = bookingData.location;
  const className = bookingData.class;
  
  if (!location || !className) {
    return 'Error: Please start from the beginning.';
  }
  
  const days = getDaysForClass(location, className);
  const dayIndex = parseInt(input) - 1;
  
  if (isNaN(dayIndex) || dayIndex < 0 || dayIndex >= days.length) {
    return `Please select a valid day number (1-${days.length})`;
  }
  
  const selectedDay = days[dayIndex];
  setBookingData(phoneNumber, 'day', selectedDay);
  setMenu(phoneNumber, 'booking_time');
  
  const timeSlots = getTimeSlotsForClass(location, className, selectedDay);
  let response = `✅ Day: *${selectedDay}*\n\n`;
  response += `⏰ *Step 4: Choose Time*\n\n`;
  response += `Available times for ${className} on ${selectedDay}:\n\n`;
  
  timeSlots.forEach((slot, index) => {
    response += `${index + 1}️⃣ ${formatTime(slot)}\n`;
  });
  
  response += `\n4️⃣ Back to Main Menu`;
  
  return response;
}

/**
 * Handle time selection
 */
function handleTimeSelection(input, phoneNumber) {
  const bookingData = getBookingData(phoneNumber);
  const location = bookingData.location;
  const className = bookingData.class;
  const day = bookingData.day;
  
  if (!location || !className || !day) {
    return 'Error: Please start from the beginning.';
  }
  
  const timeSlots = getTimeSlotsForClass(location, className, day);
  const timeIndex = parseInt(input) - 1;
  
  if (isNaN(timeIndex) || timeIndex < 0 || timeIndex >= timeSlots.length) {
    return `Please select a valid time number (1-${timeSlots.length})`;
  }
  
  const selectedTime = timeSlots[timeIndex];
  setBookingData(phoneNumber, 'time', formatTime(selectedTime));
  setMenu(phoneNumber, 'booking_names');
  
  let response = `✅ Time: *${formatTime(selectedTime)}*\n\n`;
  response += `👨‍👩‍👧 *Step 5: Your Details*\n\n`;
  response += `Please provide your details in this format:\n\n`;
  response += `*Parent Name, Child Name*\n\n`;
  response += `Example: John Tan, Emma Tan\n\n`;
  response += `0️⃣ Back to Main Menu`;
  
  return response;
}

/**
 * Handle names input
 */
function handleNamesInput(text, phoneNumber) {
  const bookingData = getBookingData(phoneNumber);
  
  // Parse names (format: "Parent Name, Child Name")
  const parts = text.split(',').map(p => p.trim());
  
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return `Please provide both names in the format:\n*Parent Name, Child Name*\n\nExample: John Tan, Emma Tan`;
  }
  
  const [parentName, childName] = parts;
  setBookingData(phoneNumber, 'parent_name', parentName);
  setBookingData(phoneNumber, 'child_name', childName);
  setMenu(phoneNumber, 'booking_confirm');
  
  const locationDetails = getLocationDetails(bookingData.location);
  
  let response = `📋 *Booking Summary*\n\n`;
  response += `Please confirm your booking:\n\n`;
  response += `📍 *Location:* ${bookingData.location}\n`;
  response += `   ${locationDetails.address}\n`;
  response += `   📞 ${locationDetails.phone}\n\n`;
  response += `🏋️ *Class:* ${bookingData.class}\n`;
  response += `📅 *Day:* ${bookingData.day}\n`;
  response += `⏰ *Time:* ${bookingData.time}\n`;
  response += `👨‍👩‍👧 *Parent:* ${parentName}\n`;
  response += `👶 *Child:* ${childName}\n\n`;
  response += `*Confirm this booking?*\n\n`;
  response += `1️⃣ Yes, Confirm\n`;
  response += `2️⃣ No, Start Over\n\n`;
  response += `0️⃣ Back to Main Menu`;
  
  return response;
}

/**
 * Handle booking confirmation
 */
function handleBookingConfirmation(input, phoneNumber, saveBookingFn) {
  if (input === '1') {
    // Confirm booking
    const data = getBookingData(phoneNumber);
    
    // Save to database
    saveBookingFn(phoneNumber, {
      type: 'new_booking',
      location: data.location,
      class_type: data.class,
      preferred_date: data.day,
      preferred_time: data.time,
      parent_name: data.parent_name,
      child_name: data.child_name
    });
    
    // Clear state
    clearBookingData(phoneNumber);
    resetToMain(phoneNumber);
    
    const locationDetails = getLocationDetails(data.location);
    
    return `✅ *Booking Request Submitted!*

Thank you! Your booking request has been submitted:

📍 *${data.location}*
🏋️ ${data.class}
📅 ${data.day}
⏰ ${data.time}
👨‍👩‍👧 Parent: ${data.parent_name}
👶 Child: ${data.child_name}

Our team will contact you at *${phoneNumber}* to confirm your booking.

📞 For urgent inquiries: ${locationDetails.phone}

Type *menu* to see all options.`;
    
  } else if (input === '2') {
    // Start over
    return startBookingFlow(phoneNumber);
  } else {
    return `Please confirm:
1️⃣ Yes, Confirm
2️⃣ No, Start Over`;
  }
}

module.exports = {
  startBookingFlow,
  handleLocationSelection,
  handleClassSelection,
  handleDaySelection,
  handleTimeSelection,
  handleNamesInput,
  handleBookingConfirmation
};
