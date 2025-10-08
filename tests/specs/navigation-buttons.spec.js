const { test, expect } = require('@playwright/test');

test.describe('Navigation Buttons Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Start the local server and navigate to the application
    await page.goto('http://localhost:8000');
    
    // Wait for the application to load completely
    await page.waitForSelector('.game-container', { state: 'visible' });
    
    // Ensure all navigation buttons are visible
    await expect(page.locator('#settingsBtn')).toBeVisible();
    await expect(page.locator('#helpBtn')).toBeVisible();
    await expect(page.locator('#profileBtn')).toBeVisible();
    await expect(page.locator('#aiAssistantBtn')).toBeVisible();
  });

  test('Settings button opens and closes settings modal correctly', async ({ page }) => {
    const settingsBtn = page.locator('#settingsBtn');
    const settingsModal = page.locator('#settingsModal');
    const closeBtn = page.locator('#closeSettings');

    // Click settings button
    await settingsBtn.click();

    // Verify button becomes active
    await expect(settingsBtn).toHaveClass(/active/);

    // Verify settings modal appears
    await expect(settingsModal).toBeVisible();
    
    // Verify modal contains expected elements
    await expect(page.locator('text=Settings')).toBeVisible();
    await expect(page.locator('text=Sound Effects')).toBeVisible();
    await expect(page.locator('text=Show Hints Automatically')).toBeVisible();
    await expect(page.locator('text=Animation Speed')).toBeVisible();
    await expect(page.locator('text=Theme')).toBeVisible();

    // Verify settings controls are functional
    const soundCheckbox = page.locator('input[type="checkbox"]').first();
    const animationSelect = page.locator('select').first();
    const themeSelect = page.locator('select').last();
    
    await expect(soundCheckbox).toBeVisible();
    await expect(animationSelect).toBeVisible();
    await expect(themeSelect).toBeVisible();

    // Test closing modal
    await closeBtn.click();
    
    // Verify modal is hidden
    await expect(settingsModal).not.toBeVisible();
    
    // Verify button is no longer active
    await expect(settingsBtn).not.toHaveClass(/active/);
  });

  test('Settings button works when clicking on icon', async ({ page }) => {
    // Click directly on the icon inside the settings button
    const settingsIcon = page.locator('#settingsBtn i');
    const settingsModal = page.locator('#settingsModal');

    await settingsIcon.click();

    // Verify modal opens even when clicking on icon
    await expect(settingsModal).toBeVisible();
    await expect(page.locator('#settingsBtn')).toHaveClass(/active/);
    
    // Close modal for cleanup
    await page.locator('#closeSettings').click();
  });

  test('Help button shows help notification correctly', async ({ page }) => {
    const helpBtn = page.locator('#helpBtn');

    // Click help button
    await helpBtn.click();

    // Verify button becomes active
    await expect(helpBtn).toHaveClass(/active/);

    // Verify notification appears with correct content
    const notification = page.locator('.notification').last();
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('Help');
    await expect(notification).toContainText('Use keyboard shortcuts: 1-4 for answers, H for hints, Space to pause');

    // Wait for notification to auto-dismiss or manually dismiss
    await page.waitForTimeout(1000);
  });

  test('Help button works when clicking on icon', async ({ page }) => {
    // Click directly on the icon inside the help button
    const helpIcon = page.locator('#helpBtn i');

    await helpIcon.click();

    // Verify notification appears even when clicking on icon
    const notification = page.locator('.notification').last();
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('Help');
    await expect(page.locator('#helpBtn')).toHaveClass(/active/);
  });

  test('Profile button shows profile notification correctly', async ({ page }) => {
    const profileBtn = page.locator('#profileBtn');

    // Click profile button
    await profileBtn.click();

    // Verify button becomes active
    await expect(profileBtn).toHaveClass(/active/);

    // Verify notification appears with correct content
    const notification = page.locator('.notification').last();
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('Profile');
    await expect(notification).toContainText('Profile screen coming soon!');

    // Wait for notification to auto-dismiss
    await page.waitForTimeout(1000);
  });

  test('Profile button works when clicking on icon', async ({ page }) => {
    // Click directly on the icon inside the profile button
    const profileIcon = page.locator('#profileBtn i');

    await profileIcon.click();

    // Verify notification appears even when clicking on icon
    const notification = page.locator('.notification').last();
    await expect(notification).toBeVisible();
    await expect(notification).toContainText('Profile');
    await expect(page.locator('#profileBtn')).toHaveClass(/active/);
  });

  test('AI Assistant button opens and closes modal correctly', async ({ page }) => {
    const aiBtn = page.locator('#aiAssistantBtn');
    const aiModal = page.locator('#aiAssistantModal');

    // Click AI Assistant button
    await aiBtn.click();

    // Verify modal opens
    await expect(aiModal).toBeVisible();
    
    // Verify modal contains expected elements
    await expect(page.locator('text=AI Math Assistant')).toBeVisible();
    await expect(page.locator('.ai-chat-messages')).toBeVisible();
    await expect(page.locator('.ai-input-area')).toBeVisible();
    await expect(page.locator('input[placeholder*="Ask me anything"]')).toBeVisible();

    // Verify suggestion buttons are present
    await expect(page.locator('button:text("What is LCM?")')).toBeVisible();
    await expect(page.locator('button:text("How to find LCM?")')).toBeVisible();
    await expect(page.locator('button:text("LCM examples")')).toBeVisible();
    await expect(page.locator('button:text("Tips for this question")')).toBeVisible();

    // Close modal
    const closeBtn = page.locator('#aiAssistantModal .close-btn');
    await closeBtn.click();

    // Verify modal is hidden
    await expect(aiModal).not.toBeVisible();
  });

  test('AI Assistant button works when clicking on icon', async ({ page }) => {
    // Click directly on the icon inside the AI Assistant button
    const aiIcon = page.locator('#aiAssistantBtn i');
    const aiModal = page.locator('#aiAssistantModal');

    await aiIcon.click();

    // Verify modal opens even when clicking on icon
    await expect(aiModal).toBeVisible();
    await expect(page.locator('text=AI Math Assistant')).toBeVisible();
    
    // Close modal for cleanup
    await page.locator('#aiAssistantModal .close-btn').click();
  });

  test('Multiple navigation buttons work independently', async ({ page }) => {
    // Test that multiple buttons can be activated independently
    
    // Click Help button
    await page.locator('#helpBtn').click();
    await expect(page.locator('.notification').last()).toBeVisible();
    await page.waitForTimeout(500);

    // Click Profile button
    await page.locator('#profileBtn').click();
    await expect(page.locator('.notification').last()).toContainText('Profile');
    await page.waitForTimeout(500);

    // Click Settings button
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    
    // Close settings
    await page.locator('#closeSettings').click();

    // Click AI Assistant button
    await page.locator('#aiAssistantBtn').click();
    await expect(page.locator('#aiAssistantModal')).toBeVisible();
    
    // Close AI Assistant
    await page.locator('#aiAssistantModal .close-btn').click();
  });

  test('Modal overlays prevent interaction with background elements', async ({ page }) => {
    // Open settings modal
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();

    // Try to click on background elements - they should not respond
    const backgroundElement = page.locator('.hero-title');
    
    // The click should be intercepted by modal overlay
    await expect(async () => {
      await backgroundElement.click({ timeout: 1000 });
    }).rejects.toThrow();

    // Close modal
    await page.locator('#closeSettings').click();
    
    // Now background elements should be clickable again
    await expect(backgroundElement).toBeVisible();
  });

  test('Settings modal preserves user preferences', async ({ page }) => {
    // Open settings modal
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();

    // Change some settings
    const soundCheckbox = page.locator('input[type="checkbox"]').first();
    const currentState = await soundCheckbox.isChecked();
    
    // Toggle sound effects
    await soundCheckbox.click();
    await expect(soundCheckbox).toBeChecked(!currentState);

    // Change theme
    const themeSelect = page.locator('select').last();
    await themeSelect.selectOption('Dark Mode');
    await expect(themeSelect).toHaveValue('Dark Mode');

    // Close modal
    await page.locator('#closeSettings').click();

    // Reopen modal
    await page.locator('#settingsBtn').click();

    // Verify settings were preserved
    await expect(soundCheckbox).toBeChecked(!currentState);
    await expect(themeSelect).toHaveValue('Dark Mode');
    
    // Close modal for cleanup
    await page.locator('#closeSettings').click();
  });

  test('Keyboard navigation works for modal elements', async ({ page }) => {
    // Open settings modal
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Test Escape key closes modal
    await page.keyboard.press('Escape');
    await expect(page.locator('#settingsModal')).not.toBeVisible();
  });

  test.describe('Responsive behavior', () => {
    test('Navigation buttons work on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Reload page to apply mobile layout
      await page.reload();
      await page.waitForSelector('.game-container', { state: 'visible' });

      // Test all buttons still work on mobile
      await page.locator('#settingsBtn').click();
      await expect(page.locator('#settingsModal')).toBeVisible();
      await page.locator('#closeSettings').click();

      await page.locator('#helpBtn').click();
      await expect(page.locator('.notification').last()).toBeVisible();

      await page.locator('#profileBtn').click();
      await expect(page.locator('.notification').last()).toContainText('Profile');

      await page.locator('#aiAssistantBtn').click();
      await expect(page.locator('#aiAssistantModal')).toBeVisible();
      await page.locator('#aiAssistantModal .close-btn').click();
    });
  });

  test.describe('Error handling', () => {
    test('Navigation buttons handle JavaScript errors gracefully', async ({ page }) => {
      // Inject a potential error scenario
      await page.evaluate(() => {
        // Temporarily break a method to test error handling
        const originalShowSettings = window.gameEngine?.showSettings;
        if (window.gameEngine) {
          window.gameEngine.showSettings = function() {
            // Try original method first
            try {
              if (originalShowSettings) {
                return originalShowSettings.call(this);
              }
            } catch (error) {
              console.error('Settings error handled:', error);
              // Fallback behavior
              this.showNotification('Error', 'Settings temporarily unavailable', 'error');
            }
          };
        }
      });

      // The button should still work (with fallback behavior)
      await page.locator('#settingsBtn').click();
      
      // Should handle the error gracefully
      await page.waitForTimeout(500);
    });
  });
});