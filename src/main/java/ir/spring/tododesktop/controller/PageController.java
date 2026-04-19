package ir.spring.tododesktop.controller;

import ir.spring.tododesktop.dto.request.TodoFilterItemsRequest;
import ir.spring.tododesktop.dto.request.TodoItemRequest;
import ir.spring.tododesktop.dto.response.ItemDetailsResponse;
import ir.spring.tododesktop.service.TodoItemService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@Controller
@RequestMapping("/page/get_all")
public class PageController {

        private final TodoItemService todoItemService;

        public PageController(TodoItemService todoItemService) {
                this.todoItemService = todoItemService;
        }

        @GetMapping
        public String showAll(Model model, Pageable pageable) {
                model.addAttribute("tasks", todoItemService.getAllItems(pageable));
                model.addAttribute("newTask", createItemRequest());
                model.addAttribute("filter", createFilterRequest());
                model.addAttribute("update", createItemRequest());
                return "mainPage";
        }

        @GetMapping("/sort")
        public String showSorted(Model model, Pageable pageable, @RequestParam(defaultValue = "createdAt") String sortItem) {
                model.addAttribute("tasks", todoItemService.getSortedItems(pageable, sortItem));
                model.addAttribute("sortItem", sortItem);
                model.addAttribute("newTask", createItemRequest());
                model.addAttribute("filter", createFilterRequest());
                model.addAttribute("update", createItemRequest());
                return "mainPage";
        }

        @GetMapping("/details")
        public String showDetails(Model model, @RequestParam Long id) {
                model.addAttribute("taskDetails", todoItemService.getItemDetails(id));
                return "mainPage";
        }

        @PostMapping("/save")
        public String saveItem(TodoItemRequest request) {
                todoItemService.addNewItem(request);
                return "redirect:/page/get_all";
        }

        @PostMapping("/apply")
        @ResponseBody
        public Page<ItemDetailsResponse> applyFilter(Pageable pageable, TodoFilterItemsRequest request) {
                System.out.println("applyFilter: " + request.getStatus());
                return todoItemService.getFilteredItems(pageable, request);
        }

        @DeleteMapping("/delete/{id}")
        public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
                System.out.println(id);
                todoItemService.itemDelete(id);
                return ResponseEntity.ok().build();
        }

        @PatchMapping("/update")
        public String updateItem(TodoItemRequest todoItemRequest, Long id) {
                todoItemService.itemUpdate(todoItemRequest, id);
                return "redirect:/page/get_all";
        }

        private TodoItemRequest createItemRequest() {
                return new TodoItemRequest();
        }

        private TodoFilterItemsRequest createFilterRequest() {
                TodoFilterItemsRequest request = new TodoFilterItemsRequest();
                LocalDateTime[] create = new LocalDateTime[2], update = new LocalDateTime[2], deadline = new LocalDateTime[2];
                request.setCreate(create);
                request.setUpdate(update);
                request.setDeadline(deadline);
                return request;
        }


}
