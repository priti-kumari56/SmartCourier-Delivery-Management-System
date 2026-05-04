package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.SignupRequest;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User();
        sampleUser.setId(1L);
        sampleUser.setEmail("user@example.com");
        sampleUser.setPassword("encodedPassword");
        sampleUser.setFullName("Test User");
        sampleUser.setPhone("9999999999");
        sampleUser.setRole(User.Role.CUSTOMER);
    }

    @Test
    void signup_Success() {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");
        request.setPhone("9999999999");

        when(userRepository.existsByEmail("user@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtUtil.generateToken("user@example.com", "CUSTOMER")).thenReturn("mock-jwt-token");

        AuthResponse response = authService.signup(request);

        assertNotNull(response);
        assertEquals("user@example.com", response.getEmail());
        assertEquals("mock-jwt-token", response.getToken());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void signup_Success_VerifiesAllFields() {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");
        request.setPhone("9999999999");

        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtUtil.generateToken(anyString(), anyString())).thenReturn("mock-jwt-token");

        AuthResponse response = authService.signup(request);

        assertNotNull(response);
        assertEquals("user@example.com", response.getEmail());
        assertEquals("Test User", response.getFullName());
        assertEquals("mock-jwt-token", response.getToken());
        assertNotNull(response.getRole());
        verify(passwordEncoder, times(1)).encode("password123");
        verify(jwtUtil, times(1)).generateToken("user@example.com", "CUSTOMER");
    }

    @Test
    void signup_SetsDefaultCustomerRole() {
        SignupRequest request = new SignupRequest();
        request.setEmail("new@example.com");
        request.setPassword("pass123");
        request.setFullName("New User");
        request.setPhone("8888888888");

        when(userRepository.existsByEmail(anyString())).thenReturn(false);
        when(passwordEncoder.encode(anyString())).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtUtil.generateToken(anyString(), anyString())).thenReturn("token");

        AuthResponse response = authService.signup(request);

        assertNotNull(response);
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void signup_EmailAlreadyExists_ThrowsException() {
        SignupRequest request = new SignupRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");
        request.setFullName("Test User");

        when(userRepository.existsByEmail("user@example.com")).thenReturn(true);

        assertThrows(RuntimeException.class, () -> authService.signup(request));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_Success() {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtUtil.generateToken("user@example.com", "CUSTOMER")).thenReturn("mock-jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("user@example.com", response.getEmail());
    }

    @Test
    void login_Success_VerifiesAllFields() {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
        when(jwtUtil.generateToken("user@example.com", "CUSTOMER")).thenReturn("mock-jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("user@example.com", response.getEmail());
        assertEquals("Test User", response.getFullName());
        assertEquals(1L, response.getId());
        assertNotNull(response.getRole());
    }

    @Test
    void login_UserNotFound_ThrowsException() {
        LoginRequest request = new LoginRequest();
        request.setEmail("unknown@example.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> authService.login(request));
    }

    @Test
    void login_WrongPassword_ThrowsException() {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("wrongPassword");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        assertThrows(RuntimeException.class, () -> authService.login(request));
    }

    @Test
    void getAllUsers_ReturnsList() {
        when(userRepository.findAll()).thenReturn(Arrays.asList(sampleUser));

        List<AuthResponse> result = authService.getAllUsers();

        assertEquals(1, result.size());
        assertEquals("user@example.com", result.get(0).getEmail());
        verify(userRepository, times(1)).findAll();
    }

    @Test
    void getAllUsers_EmptyList() {
        when(userRepository.findAll()).thenReturn(Arrays.asList());

        List<AuthResponse> result = authService.getAllUsers();

        assertTrue(result.isEmpty());
    }

    @Test
    void getAllUsers_MapsAllFields() {
        User secondUser = new User();
        secondUser.setId(2L);
        secondUser.setEmail("admin@example.com");
        secondUser.setPassword("encodedPass");
        secondUser.setFullName("Admin User");
        secondUser.setPhone("7777777777");
        secondUser.setRole(User.Role.ADMIN);

        when(userRepository.findAll()).thenReturn(Arrays.asList(sampleUser, secondUser));

        List<AuthResponse> result = authService.getAllUsers();

        assertEquals(2, result.size());
        assertEquals("admin@example.com", result.get(1).getEmail());
        assertNotNull(result.get(1).getRole());
    }

    @Test
    void getUserById_Found() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));

        AuthResponse response = authService.getUserById(1L);

        assertNotNull(response);
        assertEquals("user@example.com", response.getEmail());
        assertEquals("Test User", response.getFullName());
    }

    @Test
    void getUserById_NotFound_ThrowsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> authService.getUserById(99L));
    }

    @Test
    void deleteUser_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        doNothing().when(userRepository).deleteById(1L);

        assertDoesNotThrow(() -> authService.deleteUser(1L));
        verify(userRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteUser_CallsDeleteByIdWithCorrectId() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        doNothing().when(userRepository).deleteById(1L);

        authService.deleteUser(1L);

        verify(userRepository, times(1)).findById(1L);
        verify(userRepository, times(1)).deleteById(1L);
        verifyNoMoreInteractions(userRepository);
    }

    @Test
    void deleteUser_NotFound_ThrowsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> authService.deleteUser(99L));
        verify(userRepository, never()).deleteById(any());
    }
}