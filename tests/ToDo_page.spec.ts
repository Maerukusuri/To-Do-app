import { test, expect, Page, Locator } from '@playwright/test';

class TodoPage {
  readonly page: Page;


  readonly newTodoInput: Locator;
  readonly todoItemLabel: Locator;
  readonly todoItemToggle: Locator;
  readonly editTodoInput: Locator;
  readonly clearCompletedButton: Locator;
  readonly activeFilterButton: Locator;
  readonly allFilterButton: Locator;
  readonly completedFilterButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByTestId('text-input').first();
    this.todoItemLabel = page.getByTestId('todo-item-label');
    this.todoItemToggle = page.getByTestId('todo-item-toggle');
    this.editTodoInput = page.getByTestId('todo-item').getByTestId('text-input');
    this.clearCompletedButton = page.getByText('Clear completed');
    this.activeFilterButton = page.getByRole('link', { name: 'Active' });
    this.allFilterButton = page.getByRole('link', { name: 'All' });
    this.completedFilterButton = page.getByRole('link', { name: 'Completed' });
  }

  async goto() {
    await this.page.goto('https://todo-app.tallinn-learning.ee/');
  }

  async addTodo(item: string) {
    await this.newTodoInput.fill(item);
    await this.newTodoInput.press('Enter');
  }

  async toggleTodo(index: number = 0) {
    await this.todoItemToggle.nth(index).click();
  }

  async deleteTodo(index: number = 0) {
    const todo = this.page.getByTestId('todo-item').nth(index);
    await todo.hover(); // делаем кнопку удаления видимой
    const deleteButton = todo.getByRole('button', { name: '×' });
    await deleteButton.click();
  }

  async clearCompleted() {
    await this.clearCompletedButton.click();
  }

  async filterActive() {
    await this.activeFilterButton.click();
  }

  async filterAll() {
    await this.allFilterButton.click();
  }

  async filterCompleted() {
    await this.completedFilterButton.click();
  }

  async renameTodo(index: number, newName: string) {
    await this.todoItemLabel.nth(index).dblclick();
    await this.editTodoInput.fill(newName);
    await this.editTodoInput.press('Enter');
  }

  async getTodoCount() {
    return this.todoItemLabel.count();
  }
}

let todoPage: TodoPage;

test.beforeEach(async ({ page }) => {
  todoPage = new TodoPage(page);
  await todoPage.goto();
});

test('create single todo item', async () => {
  await todoPage.addTodo('Item 1');
  await expect(todoPage.todoItemLabel).toBeVisible();
});

test('create two todo items', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.addTodo('Item 2');
  const count = await todoPage.getTodoCount();
  expect(count).toEqual(2);
});

test('activate a todo item', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.toggleTodo();
  await expect(todoPage.page.getByTestId('todo-item')).toHaveClass(/completed/);
});

test('delete a todo item', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.deleteTodo();
  const count = await todoPage.getTodoCount();
  expect(count).toEqual(0);
});

test('create two items, complete first and clear completed', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.toggleTodo(0);
  await todoPage.addTodo('Item 2');
  let count = await todoPage.getTodoCount();
  expect(count).toEqual(2);
  await todoPage.clearCompleted();
  count = await todoPage.getTodoCount();
  expect(count).toEqual(1);
});

test('filter active items', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.addTodo('Item 2');
  await todoPage.toggleTodo(0);
  await todoPage.filterActive();
  const count = await todoPage.getTodoCount();
  expect(count).toEqual(1);
});

test('filter all items', async () => {
  await todoPage.addTodo('Item 1');
  await todoPage.addTodo('Item 2');
  await todoPage.toggleTodo(0);
  await todoPage.filterAll();
  const count = await todoPage.getTodoCount();
  expect(count).toEqual(2);
});

test('rename todo item using dblclick', async () => {
  await todoPage.addTodo('Old Name');
  await todoPage.renameTodo(0, 'New Name');
  const updated = todoPage.page.getByTestId('todo-item-label').filter({ hasText: 'New Name' });
  await expect(updated).toHaveText('New Name');
});
