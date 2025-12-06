/**
 * Conversation State Manager
 * Tracks menu context for each user
 */

// In-memory state storage
const userStates = new Map();

/**
 * Get user's current state
 */
function getState(phoneNumber) {
  if (!userStates.has(phoneNumber)) {
    userStates.set(phoneNumber, {
      currentMenu: 'main',
      lastInteraction: Date.now(),
      recommendedClass: null,
      childAge: null,
      bookingData: {}
    });
  }
  return userStates.get(phoneNumber);
}

/**
 * Set user's menu context
 */
function setMenu(phoneNumber, menuName) {
  const state = getState(phoneNumber);
  state.currentMenu = menuName;
  state.lastInteraction = Date.now();
  console.log(`  [State] ${phoneNumber} → menu: ${menuName}`);
}

/**
 * Get current menu
 */
function getCurrentMenu(phoneNumber) {
  return getState(phoneNumber).currentMenu;
}

/**
 * Set recommended class
 */
function setRecommendedClass(phoneNumber, className, age) {
  const state = getState(phoneNumber);
  state.recommendedClass = className;
  state.childAge = age;
  console.log(`  [State] ${phoneNumber} → recommended: ${className} (age: ${age})`);
}

/**
 * Get recommended class
 */
function getRecommendedClass(phoneNumber) {
  return getState(phoneNumber).recommendedClass;
}

/**
 * Reset to main menu
 */
function resetToMain(phoneNumber) {
  const state = getState(phoneNumber);
  state.currentMenu = 'main';
  state.recommendedClass = null;
  state.childAge = null;
  state.bookingData = {};
}

/**
 * Set booking data field
 */
function setBookingData(phoneNumber, field, value) {
  const state = getState(phoneNumber);
  state.bookingData[field] = value;
  console.log(`  [State] ${phoneNumber} → booking.${field}: ${value}`);
}

/**
 * Get booking data
 */
function getBookingData(phoneNumber) {
  return getState(phoneNumber).bookingData;
}

/**
 * Clear booking data
 */
function clearBookingData(phoneNumber) {
  const state = getState(phoneNumber);
  state.bookingData = {};
}

/**
 * Clear old states (cleanup every hour)
 */
setInterval(() => {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  
  for (const [phoneNumber, state] of userStates.entries()) {
    if (now - state.lastInteraction > oneHour) {
      userStates.delete(phoneNumber);
      console.log(`  [State] Cleared inactive state for ${phoneNumber}`);
    }
  }
}, 60 * 60 * 1000);

module.exports = {
  getState,
  setMenu,
  getCurrentMenu,
  setRecommendedClass,
  getRecommendedClass,
  resetToMain,
  setBookingData,
  getBookingData,
  clearBookingData
};
